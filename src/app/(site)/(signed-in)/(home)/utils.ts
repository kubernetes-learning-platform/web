import {
  CreateSessionRequestSchema,
  ErrorCode,
  type Session,
  SessionSchema,
} from "@kubernetes-learning-platform/contracts";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { request } from "@/lib/api/request";
import { body } from "@/lib/api/utils";
import type { EndedSession } from "@/lib/session/types";
import { isSignedOutError } from "@/state/query/utils";
import { sessionEndedNotice } from "./constants";
import type { HomeNotice } from "./types";

export function startBlankCluster(): Promise<Session> {
  return request("POST", "/sessions", SessionSchema, {
    body: body(CreateSessionRequestSchema, {}),
  });
}

export function isConflict(error: unknown): boolean {
  return error instanceof ApiRequestError && error.error.code === ErrorCode.CONFLICT;
}

export function homeNotice(
  error: Error | null,
  ended: EndedSession | undefined,
): HomeNotice | null {
  if (error) {
    return isSignedOutError(error)
      ? null
      : { severity: isConflict(error) ? "info" : "error", text: error.message };
  }
  return ended === "ended" ? sessionEndedNotice : null;
}
