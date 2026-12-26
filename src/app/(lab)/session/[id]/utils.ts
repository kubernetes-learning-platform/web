import { timestampDate } from "@bufbuild/protobuf/wkt";
import {
  type Session,
  SessionPhase,
  type SessionStatus,
  type StartingStep,
} from "@kubernetes-learning-platform/contracts";
import type { ITerminalOptions } from "@xterm/xterm";
import { activePhases } from "@/lib/session/constants";
import { sessionTitle } from "@/lib/session/utils";
import { notAllowedClose } from "@/lib/socket/constants";
import type { ClientMessageInit } from "@/lib/socket/types";
import { terminalHeight } from "@/state/terminal/constants";
import type { TerminalZoom } from "@/state/terminal/types";
import { colors, fonts } from "@/theme/constants";
import {
  canvasMinHeight,
  clockFormat,
  closedText,
  clusterPhases,
  ordinalRules,
  ordinalSuffixes,
  queueTitle,
  scenarioLineText,
  stageTexts,
  startingLineTexts,
  terminalLineHeight,
  terminalScrollback,
  textEncoder,
  unknownStateText,
  zoomKeys,
} from "./constants";
import type {
  LabView,
  LiveSession,
  PanelContent,
  StageText,
  StartingLine,
  StartingLineState,
  TerminalRoom,
  TerminalSize,
  ZoomKeys,
} from "./types";

export function labView(session: Session, live: LiveSession): LabView {
  const { status } = live;
  const lost = isLost(live);
  const phase = lost ? SessionPhase.RECONNECTING : (status?.phase ?? session.phase);
  const place = phase === SessionPhase.QUEUED ? queuePlace(status) : null;
  const lines = startingLines(status?.startingStep, session.scenarioId !== undefined);
  return {
    title: sessionTitle(session),
    phase,
    startedAt: status?.startedAt ?? session.startedAt,
    detail: statusDetail(phase, place, lines, status, lost ? live.attempt : null),
    place,
    lines,
  };
}

export function queuePlace(status: SessionStatus | null): number | null {
  return status?.queuePosition === undefined ? null : status.queuePosition + 1;
}

export function queueHeading(place: number | null): string {
  return place ? `You’re ${ordinal(place)} in the queue` : queueTitle;
}

export function startingLines(step: StartingStep | undefined, scenario: boolean): StartingLine[] {
  const texts = scenario ? [...startingLineTexts, scenarioLineText] : startingLineTexts;
  const current = Math.max(
    0,
    texts.findIndex((line) => step !== undefined && line.steps.includes(step)),
  );
  return texts.map((line, index) => {
    const state = lineState(index, current);
    return { id: line.id, label: state === "done" ? line.done : line.now, state };
  });
}

export function panelContent(view: LabView, live: LiveSession, hasCluster: boolean): PanelContent {
  if (live.closeCode === notAllowedClose) {
    return { kind: "loading" };
  }

  if (live.connection === "stopped" && activePhases.has(view.phase)) {
    return { kind: "stage", text: closedText, over: true };
  }

  if (clusterPhases.has(view.phase)) {
    if (hasCluster) {
      return { kind: "cluster", reconnect: reconnectInfo(view, live) };
    }
    if (view.phase === SessionPhase.LIVE) {
      return { kind: "loading" };
    }
  }

  if (view.phase === SessionPhase.QUEUED) {
    return { kind: "queued", place: view.place };
  }

  if (view.phase === SessionPhase.STARTING) {
    return { kind: "starting", lines: view.lines };
  }

  return {
    kind: "stage",
    text: stageText(view.phase),
    over: !activePhases.has(view.phase),
  };
}

export function lastStateText(since: Date | null): string {
  return since
    ? `Showing the cluster as of ${since.toLocaleTimeString(undefined, clockFormat)}`
    : "Showing the cluster as it was";
}

export function ordinal(position: number): string {
  return `${position}${ordinalSuffixes[ordinalRules.select(position)] ?? "th"}`;
}

function stageText(phase: SessionPhase): StageText {
  return stageTexts[phase] ?? unknownStateText;
}

function lineState(index: number, current: number): StartingLineState {
  if (index < current) {
    return "done";
  }
  return index === current ? "now" : "next";
}

function isLost(live: LiveSession): boolean {
  return (
    live.connection === "retrying" && live.status !== null && activePhases.has(live.status.phase)
  );
}

function statusDetail(
  phase: SessionPhase,
  place: number | null,
  lines: StartingLine[],
  status: SessionStatus | null,
  attempt: number | null,
): string | null {
  if (phase === SessionPhase.QUEUED) {
    return place ? `position ${place}` : null;
  }
  if (phase === SessionPhase.STARTING) {
    const step = lines.findIndex((line) => line.state === "now") + 1;
    return `step ${step} of ${lines.length}`;
  }
  if (phase === SessionPhase.RECONNECTING) {
    const count = attempt ?? status?.reconnectAttempt;
    return count ? `attempt ${count}` : null;
  }
  return null;
}

function reconnectInfo(view: LabView, live: LiveSession) {
  if (view.phase !== SessionPhase.RECONNECTING) {
    return null;
  }
  if (isLost(live)) {
    return { since: live.lostAt, canRetry: true };
  }
  const lastStateAt = live.status?.lastStateAt;
  return { since: lastStateAt ? timestampDate(lastStateAt) : null, canRetry: false };
}

export function terminalReady(view: LabView, live: LiveSession): boolean {
  return view.phase === SessionPhase.LIVE && live.connection === "open";
}

export function terminalInput(data: string): ClientMessageInit {
  return { body: { case: "terminalInput", value: { data: textEncoder.encode(data) } } };
}

export function terminalResize(size: TerminalSize): ClientMessageInit {
  return { body: { case: "terminalResize", value: size } };
}

export function sameSize(sent: TerminalSize | null, size: TerminalSize): boolean {
  return sent !== null && sent.cols === size.cols && sent.rows === size.rows;
}

export function measureTerminal(handle: HTMLElement): TerminalRoom {
  const panel = handle.parentElement;
  const canvas = panel?.previousElementSibling;
  const height = panel?.offsetHeight ?? terminalHeight.initial;
  const room =
    canvas instanceof HTMLElement
      ? height + canvas.offsetHeight - canvasMinHeight
      : terminalHeight.max;
  return { height, room };
}

export function heightAfterKey(key: string, height: number): number | null {
  switch (key) {
    case "ArrowUp":
      return height + terminalHeight.step;
    case "ArrowDown":
      return height - terminalHeight.step;
    case "Home":
      return terminalHeight.min;
    case "End":
      return terminalHeight.max;
    default:
      return null;
  }
}

export function zoomShortcut({ key, ctrlKey, metaKey, altKey }: ZoomKeys): TerminalZoom | null {
  return (ctrlKey || metaKey) && !altKey ? (zoomKeys.get(key) ?? null) : null;
}

export function resetFontLabel(fontSize: number): string {
  return `Reset the text size, now ${fontSize} px`;
}

export function xtermOptions(): ITerminalOptions {
  return {
    cursorBlink: true,
    cursorInactiveStyle: "outline",
    fontFamily: fonts.mono,
    lineHeight: terminalLineHeight,
    scrollback: terminalScrollback,
    theme: {
      background: colors.well,
      foreground: colors.text,
      cursor: colors.text,
      cursorAccent: colors.well,
      selectionBackground: colors.selection,
    },
  };
}
