import type { Timestamp } from "@bufbuild/protobuf/wkt";
import type { Session, SessionPhase } from "@kubernetes-learning-platform/contracts";
import type { GlyphShape } from "@/components/status/types";
import type { ApiError } from "@/lib/api/types";
import type { SessionState as LiveSessionState } from "@/state/session/types";

export type SessionState =
  | { status: "loading" }
  | { status: "ready"; session: Session }
  | { status: "failed"; error: ApiError };

export type LiveSession = Pick<
  LiveSessionState,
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

export type StageText = {
  title: string;
  text: string;
};

export type SessionStageProps = StageText & {
  over: boolean;
};

export type ClusterListProps = {
  stale: boolean;
};

export type ReconnectNoticeProps = ReconnectInfo & {
  onRetry: () => void;
};

export type HealthStatus = {
  shape: GlyphShape;
  color: string;
};
