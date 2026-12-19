import { UserSchema } from "@kubernetes-learning-platform/contracts";
import { afterEach, expect, it, vi } from "vitest";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { callApi } from "@/lib/api/callApi";
import { requestTimeoutMs, unreachableError } from "@/lib/api/constants";
import { request } from "@/lib/api/request";

const hang = (_url: string, { signal }: RequestInit) =>
  new Promise((_resolve, reject) => {
    signal?.addEventListener("abort", () => reject(signal.reason));
  });

function timeLimit(): AbortController {
  const limit = new AbortController();
  vi.spyOn(AbortSignal, "timeout").mockReturnValue(limit.signal);
  return limit;
}

afterEach(() => vi.unstubAllGlobals());

it("gives every request a time limit, and says the server can't be reached", async () => {
  vi.stubGlobal("fetch", vi.fn(hang));
  const limit = timeLimit();
  const reply = callApi("GET", "/auth/me", UserSchema);
  limit.abort();
  expect(await reply).toMatchObject({ ok: false, status: 0, error: unreachableError });
  expect(AbortSignal.timeout).toHaveBeenCalledWith(requestTimeoutMs);
});

it("says the same when the reply stalls halfway", async () => {
  const limit = timeLimit();
  const body = () => {
    limit.abort();
    return Promise.reject(limit.signal.reason);
  };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, status: 200, json: body }));
  expect(await callApi("GET", "/auth/me", UserSchema)).toMatchObject({ ok: false, status: 0 });
});

it("rejects when the caller aborts", async () => {
  vi.stubGlobal("fetch", vi.fn(hang));
  const caller = new AbortController();
  const reply = callApi("GET", "/auth/me", UserSchema, { signal: caller.signal });
  caller.abort();
  await expect(reply).rejects.toThrow();
});

it("makes an error from the status when the reply has no body", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 502 })));
  const reply = request("GET", "/auth/me", UserSchema);
  await expect(reply).rejects.toBeInstanceOf(ApiRequestError);
  await expect(reply).rejects.toMatchObject({ status: 502, error: { retryable: true } });
});
