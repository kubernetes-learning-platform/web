import { SessionPhase } from "@kubernetes-learning-platform/contracts";
import type { StageText } from "./types";

export const refreshMs = 2000;

export const unopenedTitle = "This session did not open";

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
