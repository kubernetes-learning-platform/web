import type { Session } from "@kubernetes-learning-platform/contracts";
import type { NoticeSeverity } from "@/components/notice/types";
import type { ApiError } from "@/lib/api/types";

export type ActiveSessionState =
  | { status: "loading" }
  | { status: "ready"; active: Session | null }
  | { status: "failed"; error: ApiError };

export type HomeNotice = { severity: NoticeSeverity; text: string };

export type PendingAction = "start" | "end" | null;

export type ActiveSession = {
  state: ActiveSessionState;
  pending: PendingAction;
  notice: HomeNotice | null;
  dismissNotice: () => void;
  reload: () => Promise<void>;
  start: () => Promise<void>;
  end: (session: Session) => Promise<void>;
};

export type RunningSessionProps = {
  session: Session;
  ending: boolean;
  onEnd: () => Promise<void>;
};

export type StartClusterProps = {
  starting: boolean;
  onStart: () => void;
};

export type EndSessionDialogProps = {
  open: boolean;
  ending: boolean;
  onCancel: () => void;
  onEnd: () => void;
};
