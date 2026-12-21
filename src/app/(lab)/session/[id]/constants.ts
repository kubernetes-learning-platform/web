import { SessionPhase } from "@kubernetes-learning-platform/contracts";
import dynamic from "next/dynamic";
import type { StageText } from "./types";

export const Terminal = dynamic(() => import("./XtermView").then((module) => module.XtermView), {
  ssr: false,
});

export const terminalTitle = "Terminal";

export const terminalHost = "learner@workstation";

export const pausedLabel = "Paused";

export const terminalCrashedText =
  "The terminal stopped working. Try again, or reload the page. Your shell keeps running.";

export const terminalFontSize = 14;

export const terminalLineHeight = 1.3;

export const terminalScrollback = 1000;

export const textEncoder = new TextEncoder();

export const unopenedTitle = "This session didn’t open";

export const unknownSessionText = "It doesn’t exist, or it belongs to another account.";

export const closedText: StageText = {
  title: "The lab lost its connection",
  text: "The problem is on our side. Nothing you did caused it. Reload the page to reconnect.",
};

export const stageTexts: Record<SessionPhase, StageText> = {
  [SessionPhase.UNSPECIFIED]: {
    title: "This page doesn’t recognize the session’s state",
    text: "Reload the page. If that doesn’t help, go back to home and start a new session.",
  },
  [SessionPhase.QUEUED]: {
    title: "You’re in the queue",
    text: "Each learner gets a dedicated three-node cluster, so only a few run at once. Your session starts automatically when a cluster is free. Keep this tab open.",
  },
  [SessionPhase.STARTING]: {
    title: "Starting your cluster",
    text: "Three nodes are joining the cluster. This page updates automatically.",
  },
  [SessionPhase.LIVE]: {
    title: "Your cluster is live",
    text: "Waiting for the first view of the cluster.",
  },
  [SessionPhase.RECONNECTING]: {
    title: "Reconnecting to your cluster",
    text: "The connection dropped. This page reconnects automatically.",
  },
  [SessionPhase.ENDED]: {
    title: "Session ended. The cluster was deleted.",
    text: "Start a new session from home.",
  },
  [SessionPhase.FAILED]: {
    title: "Your cluster didn’t start",
    text: "The problem is on our side. Nothing you did caused it.",
  },
};

export const clusterPhases: ReadonlySet<SessionPhase> = new Set([
  SessionPhase.LIVE,
  SessionPhase.RECONNECTING,
]);

export const reconnectingTitle = "Connection lost. Reconnecting…";

export const retryLabel = "Retry now";

export const ordinalRules = new Intl.PluralRules("en", { type: "ordinal" });

export const ordinalSuffixes: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "st",
  two: "nd",
  few: "rd",
};

export const clockFormat: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
};
