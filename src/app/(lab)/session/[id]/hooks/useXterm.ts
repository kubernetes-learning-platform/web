import { FitAddon } from "@xterm/addon-fit";
import { Terminal as Xterm } from "@xterm/xterm";
import { type RefObject, useEffect, useEffectEvent, useRef } from "react";
import type { TerminalPanelProps } from "@/app/(lab)/session/[id]/types";
import { xtermOptions, zoomShortcut } from "@/app/(lab)/session/[id]/utils";
import { noSeq } from "@/state/session/constants";
import { useTerminalStore } from "@/state/terminal/terminalStore";
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";
import type { TerminalChunk } from "@/state/terminal/types";
import { chunksAfter } from "@/state/terminal/utils";

export function useXterm({
  paused,
  onInput,
  onResize,
}: TerminalPanelProps): RefObject<HTMLDivElement | null> {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const xtermRef = useRef<Xterm | null>(null);
  const fitRef = useRef<(() => void) | null>(null);
  const fontSize = useTerminalViewStore((store) => store.fontSize);

  const typed = useEffectEvent((data: string) => onInput(data));
  const sized = useEffectEvent((cols: number, rows: number) => onResize({ cols, rows }));

  useEffect(() => {
    const box = boxRef.current;
    if (!box) {
      return;
    }

    const xterm = new Xterm(xtermOptions());
    const fit = new FitAddon();
    xterm.loadAddon(fit);
    xterm.attachCustomKeyEventHandler((event) => zoomShortcut(event) === null);
    xterm.open(box);
    xtermRef.current = xterm;
    fitRef.current = () => {
      fit.fit();
      sized(xterm.cols, xterm.rows);
    };

    let written = noSeq;
    const write = (chunks: TerminalChunk[]) => {
      for (const chunk of chunksAfter(chunks, written)) {
        xterm.write(chunk.data);
        written = chunk.seq;
      }
    };
    write(useTerminalStore.getState().chunks);
    const unsubscribe = useTerminalStore.subscribe((store) => write(store.chunks));

    const typing = xterm.onData((data) => typed(data));
    const observer = new ResizeObserver(() => fitRef.current?.());
    observer.observe(box);

    return () => {
      observer.disconnect();
      typing.dispose();
      unsubscribe();
      xterm.dispose();
      xtermRef.current = null;
      fitRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (xtermRef.current) {
      xtermRef.current.options.fontSize = fontSize;
      fitRef.current?.();
    }
  }, [fontSize]);

  useEffect(() => {
    if (xtermRef.current) {
      xtermRef.current.options.disableStdin = paused;
    }
  }, [paused]);

  return boxRef;
}
