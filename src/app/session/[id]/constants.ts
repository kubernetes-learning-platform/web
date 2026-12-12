import { Health, SessionPhase } from "@kubernetes-learning-platform/contracts";
import type { HealthStatus, StageText } from "./types";

export const unopenedTitle = "This session did not open";

export const closedText: StageText = {
  title: "The lab lost its connection",
  text: "This is a fault on our side, not something you did. Reload the page to connect again.",
};

export const stageTexts: Record<SessionPhase, StageText> = {
  [SessionPhase.UNSPECIFIED]: {
    title: "This session is in an unknown state",
    text: "Go back home to start a new one.",
  },
  [SessionPhase.QUEUED]: {
    title: "You are in line",
    text: "Every learner gets a real three-node cluster, so only a few run at once. Yours starts on its own when one frees up. Keep this tab open.",
  },
  [SessionPhase.STARTING]: {
    title: "Starting your cluster",
    text: "Three nodes are joining one cluster. This page follows along on its own.",
  },
  [SessionPhase.LIVE]: {
    title: "Your cluster is live",
    text: "The diagram and the terminal are still being built, so there is nothing to see here yet.",
  },
  [SessionPhase.RECONNECTING]: {
    title: "Reconnecting to your cluster",
    text: "The link dropped. It comes back on its own.",
  },
  [SessionPhase.ENDED]: {
    title: "This cluster has been deleted",
    text: "The session is over. You can start a new one from home.",
  },
  [SessionPhase.FAILED]: {
    title: "The cluster did not start",
    text: "This is a fault on our side, not something you did.",
  },
};

export const clusterPhases: ReadonlySet<SessionPhase> = new Set([
  SessionPhase.LIVE,
  SessionPhase.RECONNECTING,
]);

export const reconnectingTitle = "Reconnecting";

export const retryLabel = "Retry now";

export const staleOpacity = 0.75;

export const kindOrder: readonly string[] = ["Node", "Deployment", "ReplicaSet", "Pod", "Service"];

export const healthStatuses: Record<Health, HealthStatus> = {
  [Health.UNSPECIFIED]: { shape: "ring", color: "text.secondary" },
  [Health.OK]: { shape: "dot", color: "success.main" },
  [Health.PROGRESSING]: { shape: "half", color: "warning.main" },
  [Health.WARNING]: { shape: "triangle", color: "warning.main" },
  [Health.ERROR]: { shape: "cross", color: "error.main" },
  [Health.UNKNOWN]: { shape: "ring", color: "text.secondary" },
  [Health.TERMINATING]: { shape: "minus", color: "text.hint" },
};

export const clockFormat: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
};
