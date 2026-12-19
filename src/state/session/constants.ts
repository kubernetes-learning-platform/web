import type { SessionState } from "./types";

export const sessionsKey = ["sessions"] as const;

export const noSeq = 0n;

export const initialSession: SessionState = {
  status: null,
  lastSeq: noSeq,
  connection: "connecting",
  attempt: 0,
  lostAt: null,
  closeCode: null,
};
