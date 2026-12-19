import {
  CreateSessionRequestSchema,
  ErrorCode,
  type Session,
  SessionSchema,
} from "@kubernetes-learning-platform/contracts";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { callApi } from "@/lib/api/callApi";
import { request } from "@/lib/api/request";
import { body } from "@/lib/api/utils";
import { isSignedOutError } from "@/state/query/utils";
import { sessionEndedNotice } from "./constants";
import type { EndedSession, HomeNotice } from "./types";

export function startBlankCluster(): Promise<Session> {
  return request("POST", "/sessions", SessionSchema, {
    body: body(CreateSessionRequestSchema, {}),
  });
}

export async function endSession(session: Session): Promise<EndedSession> {
  const result = await callApi("DELETE", `/sessions/${session.id}`, SessionSchema);
  if (result.ok) {
    return "ended";
  }
  if (result.error.code === ErrorCode.NOT_FOUND) {
    return "gone";
  }
  throw new ApiRequestError(result);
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
