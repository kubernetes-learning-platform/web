import type { ServerMessage, SessionStatus } from "@kubernetes-learning-platform/contracts";

export type Connection = "connecting" | "open" | "retrying" | "stopped";

export type SessionState = {
  status: SessionStatus | null;
  lastSeq: bigint;
  connection: Connection;
  attempt: number;
  lostAt: Date | null;
  closeCode: number | null;
};

export type SessionStore = SessionState & {
  receive: (message: ServerMessage) => void;
  opened: () => void;
  retrying: (attempt: number) => void;
  stopped: (code: number) => void;
  forgetSeq: () => void;
  reset: () => void;
};
