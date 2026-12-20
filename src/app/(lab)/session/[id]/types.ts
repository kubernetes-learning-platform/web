import type { Timestamp } from "@bufbuild/protobuf/wkt";
import type { SessionPhase } from "@kubernetes-learning-platform/contracts";
import type { ReactNode } from "react";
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
};

export type ReconnectInfo = {
  since: Date | null;
  canRetry: boolean;
};

export type PanelContent =
  | { kind: "loading" }
  | { kind: "stage"; text: StageText; over: boolean }
  | { kind: "cluster"; reconnect: ReconnectInfo | null };

export type LabSocket = {
  retryNow: () => void;
};

export type SessionToolbarProps = {
  view: LabView | null;
};

export type LabFrameProps = SessionToolbarProps & {
  fill?: boolean;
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
