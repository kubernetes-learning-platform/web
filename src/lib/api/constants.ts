import { ErrorCode } from "@kubernetes-learning-platform/contracts";
import type { ApiErrorInit } from "./types";

export const requestTimeoutMs = 10_000;

export const unreachableError: ApiErrorInit = {
  code: ErrorCode.UNAVAILABLE,
  message: "Can’t reach the server. Check your connection, then try again.",
  retryable: true,
};

export const unreadableReplyError: ApiErrorInit = {
  code: ErrorCode.INTERNAL,
  message: "The server sent a reply this page can’t read. Reload the page.",
};

export const serverError: ApiErrorInit = {
  code: ErrorCode.INTERNAL,
  message: "The server failed to handle this request. The problem is on our side.",
};

export const requestError: ApiErrorInit = {
  code: ErrorCode.INVALID_ARGUMENT,
  message: "The server didn’t accept this request.",
};

export const unavailableError: ApiErrorInit = {
  code: ErrorCode.UNAVAILABLE,
  message: "The server isn’t available right now. Try again in a minute.",
  retryable: true,
};

export const errorsByStatus: ReadonlyMap<number, ApiErrorInit> = new Map([
  [401, { code: ErrorCode.FORBIDDEN, message: "You’re signed out. Sign in to continue." }],
  [403, { code: ErrorCode.FORBIDDEN, message: "Your account can’t do this." }],
  [404, { code: ErrorCode.NOT_FOUND, message: "This doesn’t exist, or it was deleted." }],
  [
    409,
    {
      code: ErrorCode.CONFLICT,
      message: "This changed in the meantime. Reload the page to see the current state.",
    },
  ],
  [502, unavailableError],
  [503, unavailableError],
  [504, unavailableError],
]);
