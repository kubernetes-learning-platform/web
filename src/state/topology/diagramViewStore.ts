import { create } from "zustand";
import { persist } from "zustand/middleware";
import { diagramViewKey, initialDiagramView } from "./constants";
import type { DiagramView, DiagramViewStore } from "./types";
import { savedDiagramView } from "./utils";

export const useDiagramViewStore = create<DiagramViewStore>()(
  persist<DiagramViewStore, [], [], DiagramView>(
    (set) => ({
      ...initialDiagramView,

      toggleSystemPods: () => set((store) => ({ systemPods: !store.systemPods })),
    }),
    {
      name: diagramViewKey,
      partialize: ({ systemPods }) => ({ systemPods }),
      merge: (saved, store) => ({ ...store, ...savedDiagramView(saved) }),
    },
  ),
);
