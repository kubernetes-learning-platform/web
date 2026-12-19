import { expect, it } from "vitest";
import { providerPath, safeNext } from "@/app/(site)/login/utils";

const site = "https://kubelab.example";

it.for(["/", "/session/a1", "/session/a1?tab=2#logs", "/a/b/../c", "/%09/x"])(
  "keeps %s on the site",
  (path) => {
    expect(new URL(safeNext(path), site).href).toBe(new URL(path, site).href);
  },
);

it.for([
  null,
  "",
  "session/a1",
  "//evil.example",
  "///evil.example",
  "///",
  "/\\evil.example",
  "/\t/evil.example",
  "/\n/evil.example",
  "/\r/evil.example",
  "\t//evil.example",
  "/.//evil.example",
  "/..//evil.example",
  "/a/..//evil.example",
  "/./\\evil.example",
  "https://evil.example",
  "http://",
  "javascript:alert(1)",
])("falls back to home for %j", (value) => {
  expect(safeNext(value)).toBe("/");
});

it("reads the address the way the browser hands it over", () => {
  const params = new URLSearchParams("next=/%09/evil.example");
  expect(safeNext(params.get("next"))).toBe("/");
});

it("passes the target on to the provider, encoded", () => {
  expect(providerPath("github", "/session/a1?tab=2")).toBe(
    "/api/auth/login/github?next=%2Fsession%2Fa1%3Ftab%3D2",
  );
});
