import { useEffect, useEffectEvent, useRef } from "react";
import type { TerminalLink, TerminalSize } from "@/app/(lab)/session/[id]/types";
import { sameSize, terminalInput, terminalResize } from "@/app/(lab)/session/[id]/utils";
import type { ClientMessageInit } from "@/lib/socket/types";

export function useTerminalLink(
  send: (message: ClientMessageInit) => void,
  ready: boolean,
): TerminalLink {
  const sizeRef = useRef<TerminalSize | null>(null);
  const sentRef = useRef<TerminalSize | null>(null);

  const sendSize = useEffectEvent(() => {
    if (sizeRef.current) {
      send(terminalResize(sizeRef.current));
      sentRef.current = sizeRef.current;
    }
  });

  useEffect(() => {
    sentRef.current = null;
    if (ready) {
      sendSize();
    }
  }, [ready]);

  return {
    onInput: (data) => {
      if (ready) {
        send(terminalInput(data));
      }
    },
    onResize: (size) => {
      sizeRef.current = size;
      if (ready && !sameSize(sentRef.current, size)) {
        sendSize();
      }
    },
  };
}
