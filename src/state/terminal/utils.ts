import { noSeq } from "@/state/session/constants";
import { initialTerminalView, keptChunks, terminalFontSize, terminalHeight } from "./constants";
import type { Range, TerminalChunk, TerminalView, TerminalZoom } from "./types";

export function appendChunk(chunks: TerminalChunk[], chunk: TerminalChunk): TerminalChunk[] {
  if (chunk.seq <= (chunks.at(-1)?.seq ?? noSeq)) {
    return chunks;
  }
  return [...chunks.slice(1 - keptChunks), chunk];
}

export function chunksAfter(chunks: TerminalChunk[], seq: bigint): TerminalChunk[] {
  return chunks.filter((chunk) => chunk.seq > seq);
}

export function clamp(value: number, { min, max }: Range): number {
  return Math.round(Math.min(Math.max(value, min), max));
}

export function zoomedFontSize(fontSize: number, change: TerminalZoom): number {
  if (change === "initial") {
    return terminalFontSize.initial;
  }
  const step = change === "larger" ? terminalFontSize.step : -terminalFontSize.step;
  return clamp(fontSize + step, terminalFontSize);
}

export function savedTerminalView(saved: unknown): TerminalView {
  const view: Partial<Record<keyof TerminalView, unknown>> =
    typeof saved === "object" && saved !== null ? saved : {};
  return {
    height: savedNumber(view.height, initialTerminalView.height, terminalHeight),
    maximized: view.maximized === true,
    fontSize: savedNumber(view.fontSize, initialTerminalView.fontSize, terminalFontSize),
  };
}

function savedNumber(value: unknown, initial: number, range: Range): number {
  return typeof value === "number" && Number.isFinite(value) ? clamp(value, range) : initial;
}
