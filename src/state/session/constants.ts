import type { SessionState } from "./types";

export const noSeq = BigInt(0);

export const initialSession: SessionState = {
  status: null,
  lastSeq: noSeq,
  connection: "connecting",
  attempt: 0,
  lostAt: null,
  closeCode: null,
};
