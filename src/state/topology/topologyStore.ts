import { create } from "zustand";
import { emptyTopology } from "./constants";
import { applyTopology } from "./topologyReducer";
import type { TopologyStore } from "./types";

export const useTopologyStore = create<TopologyStore>()((set) => ({
  topology: emptyTopology,

  apply: (message) =>
    set((store) => {
      const topology = applyTopology(store.topology, message);
      return topology === store.topology ? store : { topology };
    }),

  reset: () => set({ topology: emptyTopology }),
}));
