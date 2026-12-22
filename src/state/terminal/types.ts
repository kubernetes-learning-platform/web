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

export type TerminalView = {
  height: number;
  maximized: boolean;
  fontSize: number;
};

export type TerminalZoom = "smaller" | "initial" | "larger";

export type TerminalViewStore = TerminalView & {
  resize: (height: number) => void;
  toggleMaximized: () => void;
  zoom: (change: TerminalZoom) => void;
};

export type Range = {
  min: number;
  max: number;
};
