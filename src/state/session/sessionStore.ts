import { create } from "zustand";
import { useTerminalStore } from "@/state/terminal/terminalStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { isTopologyMessage } from "@/state/topology/utils";
import { initialSession, noSeq } from "./constants";
import type { SessionStore } from "./types";

export const useSessionStore = create<SessionStore>()((set, get) => ({
  ...initialSession,

  receive: (message) => {
    if (message.seq > noSeq) {
      if (message.seq <= get().lastSeq) {
        return;
      }
      set({ lastSeq: message.seq });
    }

    const { body } = message;
    if (body.case === "sessionStatus") {
      set({ status: body.value });
    } else if (body.case === "terminalOutput") {
      useTerminalStore.getState().append(message.seq, body.value.data);
    } else if (isTopologyMessage(body)) {
      useTopologyStore.getState().apply(body);
    }
  },

  opened: () => set({ connection: "open", attempt: 0, lostAt: null }),

  retrying: (attempt) =>
    set((store) => ({
      connection: "retrying",
      attempt,
      lostAt: store.lostAt ?? new Date(),
    })),

  stopped: (code) => set({ connection: "stopped", closeCode: code }),

  forgetSeq: () => set({ lastSeq: noSeq }),

  reset: () => {
    set(initialSession);
    useTopologyStore.getState().reset();
    useTerminalStore.getState().reset();
  },
}));
