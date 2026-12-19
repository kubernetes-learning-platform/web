import { useCallback, useEffect, useRef } from "react";
import type { LabSocket } from "@/app/session/[id]/types";
import { notAllowedClose } from "@/lib/socket/constants";
import { openSessionSocket } from "@/lib/socket/sessionSocket";
import type { SessionSocket } from "@/lib/socket/types";
import { useAccountStore } from "@/state/account/accountStore";
import { useSessionStore } from "@/state/session/sessionStore";
import { useTopologyStore } from "@/state/topology/topologyStore";

export function useLabSocket(sessionId: string, enabled: boolean): LabSocket {
  const signedOut = useAccountStore((store) => store.signedOut);
  const recheck = useAccountStore((store) => store.recheck);
  const socketRef = useRef<SessionSocket | null>(null);

  useEffect(() => {
    useSessionStore.getState().reset();
    if (!enabled) {
      return;
    }

    const socket = openSessionSocket(sessionId, {
      onOpen: () => useSessionStore.getState().opened(),
      onMessage: (message) => useSessionStore.getState().receive(message),
      onRetry: (attempt) => {
        useSessionStore.getState().retrying(attempt);
        void recheck();
      },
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
        useSessionStore.getState().forgetSeq();
        socket.reopen();
      }
    });

    return () => {
      unsubscribe();
      socket.close();
      socketRef.current = null;
      useSessionStore.getState().reset();
    };
  }, [sessionId, enabled, signedOut, recheck]);

  const retryNow = useCallback(() => socketRef.current?.retryNow(), []);
  return { retryNow };
}
