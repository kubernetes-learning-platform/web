import { unstable_doesMiddlewareMatch as matches } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { signInCookie } from "@/lib/account/constants";
import { config, proxy } from "@/proxy";

const site = "https://kubelab.example";

function visit(path: string, signedIn = false): string | null {
  const headers = signedIn ? { cookie: `${signInCookie}=x` } : undefined;
  return proxy(new NextRequest(new URL(path, site), { headers })).headers.get("location");
}

describe("proxy", () => {
  it("sends a visitor without the cookie to the sign-in page, and remembers where to", () => {
    expect(visit("/")).toBe(`${site}/login`);
    expect(visit("/session/a1")).toBe(`${site}/login?next=%2Fsession%2Fa1`);
    expect(visit("/session/a1?tab=2")).toBe(`${site}/login?next=%2Fsession%2Fa1%3Ftab%3D2`);
  });

  it("lets a visitor with the cookie through", () => {
    expect(visit("/session/a1", true)).toBeNull();
  });

  it("never sends anyone away from the sign-in page", () => {
    expect(visit("/login")).toBeNull();
    expect(visit("/login?next=%2F", true)).toBeNull();
  });

  it.for([
    ["/", true],
    ["/session/a1", true],
    ["/a-new-page", true],
    ["/api/auth/me", false],
    ["/ws/sessions/a1", false],
    ["/_next/static/chunks/a.js", false],
    ["/favicon.ico", false],
    ["/favicon.svg", false],
    ["/apple-touch-icon.png", false],
    ["/kubelab-wordmark.svg", false],
    ["/manifest.webmanifest", false],
  ] as const)("runs on %s: %s", ([url, expected]) => {
    expect(matches({ config, nextConfig: {}, url })).toBe(expected);
  });

  it("leaves prefetches alone, so a signed-out redirect is never cached", () => {
    const headers = { "next-router-prefetch": "1" };
    expect(matches({ config, nextConfig: {}, url: "/", headers })).toBe(false);
  });
});
