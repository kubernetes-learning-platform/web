import type { Session } from "@kubernetes-learning-platform/contracts";
import type { NoticeSeverity } from "@/components/notice/types";

export type HomeNotice = { severity: NoticeSeverity; text: string };

export type EndedSession = "ended" | "gone";

export type ActiveSession = {
  active: Session | null;
  starting: boolean;
  ending: boolean;
  notice: HomeNotice | null;
  dismissNotice: () => void;
  start: () => void;
  end: (session: Session, onDone: () => void) => void;
};

export type RunningSessionProps = {
  session: Session;
  ending: boolean;
  onEnd: (onDone: () => void) => void;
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
