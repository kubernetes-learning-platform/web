import { useRef } from "react";
import type { TerminalDrag, TerminalResize } from "@/app/(lab)/session/[id]/types";
import { heightAfterKey, measureTerminal } from "@/app/(lab)/session/[id]/utils";
import { terminalHeight } from "@/state/terminal/constants";
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";

export function useTerminalResize(): TerminalResize {
  const dragRef = useRef<TerminalDrag | null>(null);
  const resize = useTerminalViewStore((store) => store.resize);

  return {
    onPointerDown: (event) => {
      if (event.button === 0) {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { startY: event.clientY, ...measureTerminal(event.currentTarget) };
      }
    },
    onPointerMove: (event) => {
      const drag = dragRef.current;
      if (drag) {
        resize(Math.min(drag.height + drag.startY - event.clientY, drag.room));
      }
    },
    onLostPointerCapture: () => {
      dragRef.current = null;
    },
    onDoubleClick: () => resize(terminalHeight.initial),
    onKeyDown: (event) => {
      const { height, room } = measureTerminal(event.currentTarget);
      const next = heightAfterKey(event.key, height);
      if (next !== null) {
        event.preventDefault();
        resize(Math.min(next, room));
      }
    },
  };
}
