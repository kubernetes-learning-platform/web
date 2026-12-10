import { ErrorCode } from "@kubernetes-learning-platform/contracts";
import type { ApiErrorInit } from "./types";

export const unreachableError: ApiErrorInit = {
  code: ErrorCode.UNAVAILABLE,
  message: "Can't reach the server. Check your connection and try again.",
  retryable: true,
};

export const unreadableReplyError: ApiErrorInit = {
  code: ErrorCode.INTERNAL,
  message: "The server's reply couldn't be read.",
};

export const serverError: ApiErrorInit = {
  code: ErrorCode.INTERNAL,
  message: "Something went wrong on the server.",
};

export const requestError: ApiErrorInit = {
  code: ErrorCode.INVALID_ARGUMENT,
  message: "The request is invalid.",
};

export const unavailableError: ApiErrorInit = {
  code: ErrorCode.UNAVAILABLE,
  message: "The service is unavailable. Try again later.",
  retryable: true,
};

export const errorsByStatus: ReadonlyMap<number, ApiErrorInit> = new Map([
  [401, { code: ErrorCode.FORBIDDEN, message: "Sign in first." }],
  [403, { code: ErrorCode.FORBIDDEN, message: "That isn't allowed." }],
  [404, { code: ErrorCode.NOT_FOUND, message: "Not found." }],
  [409, { code: ErrorCode.CONFLICT, message: "The request clashes with the current state." }],
  [502, unavailableError],
  [503, unavailableError],
  [504, unavailableError],
]);
