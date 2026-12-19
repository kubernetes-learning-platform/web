import {
  ErrorCode,
  ListSessionsResponseSchema,
  SessionPhase,
  SessionSchema,
  UserSchema,
} from "@kubernetes-learning-platform/contracts";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { HomeScreen } from "@/app/(site)/(signed-in)/(home)/HomeScreen";
import { RequireSignIn } from "@/components/account/RequireSignIn";
import { answerApi, refusal, renderApp, reply, router } from "./app";

const live = { id: "a1", phase: SessionPhase.LIVE };
const me = () => reply(UserSchema, { id: "u1", displayName: "Alice" });
const home = (
  <RequireSignIn>
    <HomeScreen />
  </RequireSignIn>
);

it("starts a cluster and opens its lab", async () => {
  answerApi({
    "GET /api/auth/me": me,
    "GET /api/sessions": () => reply(ListSessionsResponseSchema, {}),
    "POST /api/sessions": () => reply(SessionSchema, live, 201),
  });
  renderApp(home);
  fireEvent.click(await screen.findByText("Start a blank cluster"));
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/session/a1"));
});

it("shows the session another tab started", async () => {
  let started = false;
  answerApi({
    "GET /api/auth/me": me,
    "GET /api/sessions": () =>
      reply(ListSessionsResponseSchema, { sessions: started ? [live] : [] }),
    "POST /api/sessions": () => {
      started = true;
      return refusal(409, "You already have an active session.", ErrorCode.CONFLICT);
    },
  });
  renderApp(home);
  fireEvent.click(await screen.findByText("Start a blank cluster"));
  expect(await screen.findByRole("link", { name: "Resume" })).toBeDefined();
  expect(screen.getByText("You already have an active session.")).toBeDefined();
  expect(router.push).not.toHaveBeenCalled();
});

it("asks first, ends the session, and says so", async () => {
  let ended = false;
  const calls = answerApi({
    "GET /api/auth/me": me,
    "GET /api/sessions": () => reply(ListSessionsResponseSchema, { sessions: ended ? [] : [live] }),
    "DELETE /api/sessions/a1": () => {
      ended = true;
      return reply(SessionSchema, { ...live, phase: SessionPhase.ENDED });
    },
  });
  renderApp(home);
  fireEvent.click(await screen.findByRole("button", { name: "End session" }));
  expect(calls("DELETE /api/sessions/a1")).toHaveLength(0);
  fireEvent.click(await screen.findByRole("button", { name: "End session" }));
  expect(await screen.findByText("Session ended. The cluster was deleted.")).toBeDefined();
  expect(await screen.findByText("Start a blank cluster")).toBeDefined();
});

it("goes to the sign-in page when any call says the sign-in is gone", async () => {
  answerApi({
    "GET /api/auth/me": me,
    "GET /api/sessions": () => refusal(401, "Sign in first.", ErrorCode.FORBIDDEN),
  });
  renderApp(home);
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login"));
  expect(screen.queryByText("Sign in first.")).toBeNull();
});
