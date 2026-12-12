import type { Session } from "@kubernetes-learning-platform/contracts";
import { activePhases, blankClusterTitle } from "./constants";

export function isActive(session: Session): boolean {
  return activePhases.has(session.phase);
}

export function sessionTitle(session: Session): string {
  return session.scenarioId ?? blankClusterTitle;
}
