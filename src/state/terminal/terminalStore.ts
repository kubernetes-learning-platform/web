import { create } from "zustand";
import { initialTerminal } from "./constants";
import type { TerminalStore } from "./types";
import { appendChunk } from "./utils";

export const useTerminalStore = create<TerminalStore>()((set) => ({
  ...initialTerminal,

  append: (seq, data) => set((store) => ({ chunks: appendChunk(store.chunks, { seq, data }) })),

  reset: () => set(initialTerminal),
}));
