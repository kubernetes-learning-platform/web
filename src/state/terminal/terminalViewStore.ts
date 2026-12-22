import { create } from "zustand";
import { persist } from "zustand/middleware";
import { initialTerminalView, terminalHeight, terminalViewKey } from "./constants";
import type { TerminalView, TerminalViewStore } from "./types";
import { clamp, savedTerminalView, zoomedFontSize } from "./utils";

export const useTerminalViewStore = create<TerminalViewStore>()(
  persist<TerminalViewStore, [], [], TerminalView>(
    (set) => ({
      ...initialTerminalView,

      resize: (height) => set({ height: clamp(height, terminalHeight) }),

      toggleMaximized: () => set((store) => ({ maximized: !store.maximized })),

      zoom: (change) => set((store) => ({ fontSize: zoomedFontSize(store.fontSize, change) })),
    }),
    {
      name: terminalViewKey,
      partialize: ({ height, maximized, fontSize }) => ({ height, maximized, fontSize }),
      merge: (saved, store) => ({ ...store, ...savedTerminalView(saved) }),
    },
  ),
);
