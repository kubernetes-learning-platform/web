import type { TerminalState, TerminalView } from "./types";

export const keptChunks = 1000;

export const initialTerminal: TerminalState = { chunks: [] };

export const terminalHeight = { min: 120, initial: 264, max: 640, step: 20 } as const;

export const terminalFontSize = { min: 10, initial: 14, max: 24, step: 2 } as const;

export const initialTerminalView: TerminalView = {
  height: terminalHeight.initial,
  maximized: false,
  fontSize: terminalFontSize.initial,
};

export const terminalViewKey = "kubelab-terminal";
