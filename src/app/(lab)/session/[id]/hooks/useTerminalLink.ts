import { useEffect, useEffectEvent, useRef } from "react";
import { resizeSettleMs } from "@/app/(lab)/session/[id]/constants";
import type { TerminalLink, TerminalSize } from "@/app/(lab)/session/[id]/types";
import { sameSize, terminalInput, terminalResize } from "@/app/(lab)/session/[id]/utils";
import type { ClientMessageInit } from "@/lib/socket/types";

export function useTerminalLink(
  send: (message: ClientMessageInit) => void,
  ready: boolean,
): TerminalLink {
  const sizeRef = useRef<TerminalSize | null>(null);
  const sentRef = useRef<TerminalSize | null>(null);
  const settlingRef = useRef<number | undefined>(undefined);

  const sendSize = useEffectEvent(() => {
    if (sizeRef.current && !sameSize(sentRef.current, sizeRef.current)) {
      send(terminalResize(sizeRef.current));
      sentRef.current = sizeRef.current;
    }
  });

  useEffect(() => {
    sentRef.current = null;
    if (ready) {
      sendSize();
    }
    return () => window.clearTimeout(settlingRef.current);
  }, [ready]);

  return {
    onInput: (data) => {
      if (ready) {
        window.clearTimeout(settlingRef.current);
        sendSize();
        send(terminalInput(data));
      }
    },
    onResize: (size) => {
      sizeRef.current = size;
      window.clearTimeout(settlingRef.current);
      if (!ready) {
        return;
      }
      if (sentRef.current) {
        settlingRef.current = window.setTimeout(() => sendSize(), resizeSettleMs);
      } else {
        sendSize();
      }
    },
  };
}
