import { noSeq } from "@/state/session/constants";
import { keptChunks } from "./constants";
import type { TerminalChunk } from "./types";

export function appendChunk(chunks: TerminalChunk[], chunk: TerminalChunk): TerminalChunk[] {
  if (chunk.seq <= (chunks.at(-1)?.seq ?? noSeq)) {
    return chunks;
  }
  return [...chunks.slice(1 - keptChunks), chunk];
}

export function chunksAfter(chunks: TerminalChunk[], seq: bigint): TerminalChunk[] {
  return chunks.filter((chunk) => chunk.seq > seq);
}
