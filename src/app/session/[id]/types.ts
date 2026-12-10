import type { Session } from "@kubernetes-learning-platform/contracts";
import type { ApiError } from "@/lib/api/types";

export type SessionState =
  | { status: "loading" }
  | { status: "ready"; session: Session }
  | { status: "failed"; error: ApiError };

export type SessionToolbarProps = {
  session: Session | null;
};

export type StageText = {
  title: string;
  text: string;
};

export type SessionStageProps = StageText & {
  over: boolean;
};
