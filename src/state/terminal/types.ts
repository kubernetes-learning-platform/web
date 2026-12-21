export type TerminalChunk = {
  seq: bigint;
  data: Uint8Array;
};

export type TerminalState = {
  chunks: TerminalChunk[];
};

export type TerminalStore = TerminalState & {
  append: (seq: bigint, data: Uint8Array) => void;
  reset: () => void;
};
