import type { Timestamp } from "@bufbuild/protobuf/wkt";
import type { Session, SessionPhase, StartingStep } from "@kubernetes-learning-platform/contracts";
import type { DOMAttributes, KeyboardEvent, ReactNode } from "react";
import type { GlyphShape } from "@/components/status/types";
import type { ClientMessageInit } from "@/lib/socket/types";
import type { SessionState } from "@/state/session/types";

export type SessionScreenProps = {
  params: Promise<{ id: string }>;
};

export type LiveSession = Pick<
  SessionState,
  "status" | "connection" | "attempt" | "lostAt" | "closeCode"
>;

export type LabView = {
  title: string;
  phase: SessionPhase;
  startedAt: Timestamp | undefined;
  detail: string | null;
  place: number | null;
  lines: StartingLine[];
};

export type StartingLineState = "done" | "now" | "next";

export type StartingLineText = {
  id: string;
  steps: readonly StartingStep[];
  now: string;
  done: string;
};

export type StartingLine = {
  id: string;
  label: string;
  state: StartingLineState;
};

export type StartingLineStyle = {
  word: string;
  shape: GlyphShape;
  glyph: string;
  label: string;
  wordColor: string;
  weight: number;
};

export type ReconnectInfo = {
  since: Date | null;
  canRetry: boolean;
};

export type PanelContent =
  | { kind: "loading" }
  | { kind: "stage"; text: StageText; over: boolean }
  | { kind: "queued"; place: number | null }
  | { kind: "starting"; lines: StartingLine[] }
  | { kind: "cluster"; reconnect: ReconnectInfo | null };

export type LabSocket = {
  retryNow: () => void;
  send: (message: ClientMessageInit) => void;
};

export type TerminalSize = {
  cols: number;
  rows: number;
};

export type TerminalLink = {
  onInput: (data: string) => void;
  onResize: (size: TerminalSize) => void;
};

export type TerminalRoom = {
  height: number;
  room: number;
};

export type TerminalDrag = TerminalRoom & {
  startY: number;
};

export type TerminalResize = Required<
  Pick<
    DOMAttributes<HTMLElement>,
    "onPointerDown" | "onPointerMove" | "onLostPointerCapture" | "onDoubleClick" | "onKeyDown"
  >
>;

export type ZoomKeys = Pick<KeyboardEvent, "key" | "ctrlKey" | "metaKey" | "altKey">;

export type TerminalPanelProps = TerminalLink & {
  paused: boolean;
};

export type SessionToolbarProps = {
  view: LabView | null;
};

export type LabFrameProps = SessionToolbarProps & {
  fill?: boolean;
  terminal?: ReactNode;
  maximized?: boolean;
  children: ReactNode;
};

export type StageText = {
  title: string;
  text: string;
};

export type SessionStageProps = StageText & {
  over: boolean;
};

export type ReconnectNoticeProps = ReconnectInfo & {
  onRetry: () => void;
};

export type QueueStageProps = {
  session: Session;
  place: number | null;
};

export type StartingStageProps = {
  lines: StartingLine[];
};

export type LeaveQueue = {
  leaving: boolean;
  failure: string | null;
  leave: () => void;
};
