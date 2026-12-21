import { ErrorCode, type Session, SessionSchema } from "@kubernetes-learning-platform/contracts";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { callApi } from "@/lib/api/callApi";
import { activePhases, blankClusterTitle } from "./constants";
import type { EndedSession } from "./types";

export function isActive(session: Session): boolean {
  return activePhases.has(session.phase);
}

export function sessionTitle(session: Session): string {
  return session.scenarioId ?? blankClusterTitle;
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
