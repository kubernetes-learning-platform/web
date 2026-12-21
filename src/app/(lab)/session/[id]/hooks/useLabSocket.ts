import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef } from "react";
import type { LabSocket } from "@/app/(lab)/session/[id]/types";
import { notAllowedClose } from "@/lib/socket/constants";
import { openSessionSocket } from "@/lib/socket/sessionSocket";
import type { SessionSocket } from "@/lib/socket/types";
import { accountKey } from "@/state/account/constants";
import { markSignedOut } from "@/state/account/utils";
import { useSessionStore } from "@/state/session/sessionStore";
import { useTopologyStore } from "@/state/topology/topologyStore";

export function useLabSocket(sessionId: string, enabled: boolean): LabSocket {
  const client = useQueryClient();
  const socketRef = useRef<SessionSocket | null>(null);

  const onRetry = useEffectEvent((attempt: number) => {
    useSessionStore.getState().retrying(attempt);
    void client.refetchQueries({ queryKey: accountKey });
  });

  const onStop = useEffectEvent((code: number) => {
    useSessionStore.getState().stopped(code);
    if (code === notAllowedClose) {
      markSignedOut(client);
    }
  });

  useEffect(() => {
    useSessionStore.getState().reset();
    if (!enabled) {
      return;
    }

    const socket = openSessionSocket(sessionId, {
      onOpen: () => useSessionStore.getState().opened(),
      onMessage: (message) => useSessionStore.getState().receive(message),
      onRetry: (attempt) => onRetry(attempt),
      onStop: (code) => onStop(code),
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
  }, [sessionId, enabled]);

  return {
    retryNow: () => socketRef.current?.retryNow(),
    send: (message) => socketRef.current?.send(message),
  };
}
