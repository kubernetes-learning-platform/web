import { SessionPhase } from "@kubernetes-learning-platform/contracts";

export const blankClusterTitle = "Blank cluster";

export const activePhases: ReadonlySet<SessionPhase> = new Set([
  SessionPhase.QUEUED,
  SessionPhase.STARTING,
  SessionPhase.LIVE,
  SessionPhase.RECONNECTING,
]);

export const waitingPhases: ReadonlySet<SessionPhase> = new Set([
  SessionPhase.QUEUED,
  SessionPhase.STARTING,
  SessionPhase.RECONNECTING,
]);
