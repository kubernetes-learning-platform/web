import { SessionPhase, StartingStep } from "@kubernetes-learning-platform/contracts";
import dynamic from "next/dynamic";
import type { TerminalZoom } from "@/state/terminal/types";
import type { StageText, StartingLineState, StartingLineStyle, StartingLineText } from "./types";

export const Terminal = dynamic(() => import("./XtermView").then((module) => module.XtermView), {
  ssr: false,
});

export const terminalTitle = "Terminal";

export const terminalHost = "learner@workstation";

export const pausedLabel = "Paused";

export const terminalCrashedText =
  "The terminal stopped working. Try again, or reload the page. Your shell keeps running.";

export const resizeLabel = "Resize the terminal";

export const maximizeLabel = "Maximize the terminal";

export const restoreLabel = "Restore the terminal";

export const textSizeLabel = "Text size";

export const smallerLabel = "Make the text smaller";

export const largerLabel = "Make the text larger";

export const zoomKeys: ReadonlyMap<string, TerminalZoom> = new Map([
  ["=", "larger"],
  ["+", "larger"],
  ["-", "smaller"],
  ["0", "initial"],
]);

export const panelGap = 10;

export const canvasMinHeight = 160;

export const resizeSettleMs = 150;

export const terminalLineHeight = 1.3;

export const terminalScrollback = 1000;

export const textEncoder = new TextEncoder();

export const unopenedTitle = "This session didn’t open";

export const unknownSessionText = "It doesn’t exist, or it belongs to another account.";

export const closedText: StageText = {
  title: "The lab lost its connection",
  text: "The problem is on our side. Nothing you did caused it. Reload the page to reconnect.",
};

export const unknownStateText: StageText = {
  title: "This page doesn’t recognize the session’s state",
  text: "Reload the page. If that doesn’t help, go back to home and start a new session.",
};

export const queueTitle = "You’re in the queue";

export const queueText =
  "Each learner gets a dedicated three-node cluster, so only a few run at once. Your session starts automatically when a cluster is free. Keep this tab open.";

export const leaveQueueLabel = "Leave the queue";

export const startingTitle = "Starting your cluster";

export const startingLineTexts: readonly StartingLineText[] = [
  {
    id: "nodes",
    steps: [StartingStep.WAITING_FOR_SANDBOX, StartingStep.CONNECTING, StartingStep.CREATING_NODES],
    now: "Creating 3 nodes",
    done: "3 nodes created",
  },
  {
    id: "control-plane",
    steps: [StartingStep.STARTING_CONTROL_PLANE],
    now: "Starting the control plane",
    done: "Control plane ready",
  },
  {
    id: "workers",
    steps: [StartingStep.JOINING_WORKERS],
    now: "Workers w1 and w2 joining",
    done: "Workers w1 and w2 joined",
  },
];

export const scenarioLineText: StartingLineText = {
  id: "scenario",
  steps: [StartingStep.APPLYING_SCENARIO],
  now: "Scenario setup",
  done: "Scenario set up",
};

export const startingLineStyles: Record<StartingLineState, StartingLineStyle> = {
  done: {
    word: "Done",
    shape: "check",
    glyph: "success.main",
    label: "text.primary",
    wordColor: "text.secondary",
    weight: 400,
  },
  now: {
    word: "Now",
    shape: "half",
    glyph: "warning.main",
    label: "text.primary",
    wordColor: "warning.main",
    weight: 600,
  },
  next: {
    word: "Next",
    shape: "ring",
    glyph: "text.hint",
    label: "text.hint",
    wordColor: "text.hint",
    weight: 400,
  },
};

export const stageTexts: Partial<Record<SessionPhase, StageText>> = {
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
