import {
  AuthMethod,
  AuthMethodsSchema,
  ErrorCode,
  UserSchema,
} from "@kubernetes-learning-platform/contracts";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { SignIn } from "@/app/(site)/login/SignIn";
import { RequireSignIn } from "@/components/account/RequireSignIn";
import { DataBoundary } from "@/components/data/DataBoundary";
import { answerApi, refusal, renderApp, reply, router } from "./app";

const signedOut = () => refusal(401, "Sign in first.", ErrorCode.FORBIDDEN);
const alice = () => reply(UserSchema, { id: "u1", displayName: "Alice" });
const byName = () => reply(AuthMethodsSchema, { methods: [AuthMethod.NAME] });
const login = (
  <DataBoundary>
    <SignIn />
  </DataBoundary>
);

async function submitName(name: string) {
  const field = await screen.findByLabelText<HTMLInputElement>("Your name");
  fireEvent.change(field, { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

it("keeps the typed name when api refuses it", async () => {
  answerApi({
    "GET /api/auth/me": signedOut,
    "GET /api/auth/methods": byName,
    "POST /api/auth/login": () => refusal(400, "Names are 1 to 40 characters."),
  });
  renderApp(login);
  await submitName("Alice");
  expect(await screen.findByText("Names are 1 to 40 characters.")).toBeDefined();
  expect(screen.getByLabelText<HTMLInputElement>("Your name").value).toBe("Alice");
  expect(router.replace).not.toHaveBeenCalled();
});

it("goes on to the page that asked, and the button waits until then", async () => {
  window.history.replaceState(null, "", "/login?next=%2Fsession%2Fa1");
  answerApi({
    "GET /api/auth/me": signedOut,
    "GET /api/auth/methods": byName,
    "POST /api/auth/login": alice,
  });
  renderApp(login);
  await submitName("Alice");
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/session/a1"));
  expect(screen.getByRole("button", { name: /Sign in/ }).getAttribute("aria-busy")).toBe("true");
});

it("never follows a target on another site", async () => {
  window.history.replaceState(null, "", "/login?next=/%09/evil.example");
  answerApi({ "GET /api/auth/me": alice, "GET /api/auth/methods": byName });
  renderApp(login);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/"));
});

it("says what failed, and loads again on request", async () => {
  let up = false;
  answerApi({
    "GET /api/auth/me": signedOut,
    "GET /api/auth/methods": () => (up ? byName() : refusal(500, "The database is down.")),
  });
  renderApp(login);
  expect(await screen.findByText("The database is down.")).toBeDefined();
  up = true;
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(await screen.findByLabelText("Your name")).toBeDefined();
});

it("sends a signed-out browser to the sign-in page, and shows nothing meanwhile", async () => {
  window.history.replaceState(null, "", "/session/a1");
  answerApi({ "GET /api/auth/me": signedOut });
  renderApp(<RequireSignIn>the lab</RequireSignIn>);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login?next=%2Fsession%2Fa1"));
  expect(screen.queryByText("the lab")).toBeNull();
});
