import { useCallback, useEffect, useRef } from "react";
import { notAllowedClose } from "@/lib/socket/constants";
import { openSessionSocket } from "@/lib/socket/sessionSocket";
import type { SessionSocket } from "@/lib/socket/types";
import { resync } from "@/lib/socket/utils";
import { useAccountStore } from "@/state/account/accountStore";
import { noSeq } from "@/state/session/constants";
import { useSessionStore } from "@/state/session/sessionStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import type { LabSocket } from "./types";

export function useLabSocket(sessionId: string, enabled: boolean): LabSocket {
  const signedOut = useAccountStore((store) => store.signedOut);
  const socketRef = useRef<SessionSocket | null>(null);

  useEffect(() => {
    useSessionStore.getState().reset();
    if (!enabled) {
      return;
    }

    const socket = openSessionSocket(sessionId, {
      onOpen: (reopened) => {
        const store = useSessionStore.getState();
        store.opened();
        if (reopened && store.lastSeq > noSeq) {
          socket.send(resync(store.lastSeq));
        }
      },
      onMessage: (message) => useSessionStore.getState().receive(message),
      onRetry: (attempt) => useSessionStore.getState().retrying(attempt),
      onStop: (code) => {
        useSessionStore.getState().stopped(code);
        if (code === notAllowedClose) {
          signedOut();
        }
      },
    });
    socketRef.current = socket;

    const unsubscribe = useTopologyStore.subscribe((store, previous) => {
      if (store.topology.needsResync && !previous.topology.needsResync) {
        socket.send(resync(useSessionStore.getState().lastSeq));
      }
    });

    return () => {
      unsubscribe();
      socket.close();
      socketRef.current = null;
      useSessionStore.getState().reset();
    };
  }, [sessionId, enabled, signedOut]);

  const retryNow = useCallback(() => socketRef.current?.retryNow(), []);
  return { retryNow };
}
