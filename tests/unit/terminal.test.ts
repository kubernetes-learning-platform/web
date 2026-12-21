import { create } from "@bufbuild/protobuf";
import {
  SessionPhase,
  SessionSchema,
  SessionStatusSchema,
  TerminalOutputSchema,
} from "@kubernetes-learning-platform/contracts";
import { beforeEach, expect, it } from "vitest";
import {
  labView,
  sameSize,
  terminalInput,
  terminalReady,
  terminalResize,
} from "@/app/(lab)/session/[id]/utils";
import { initialSession } from "@/state/session/constants";
import { useSessionStore } from "@/state/session/sessionStore";
import type { Connection } from "@/state/session/types";
import { keptChunks } from "@/state/terminal/constants";
import { useTerminalStore } from "@/state/terminal/terminalStore";
import { appendChunk, chunksAfter } from "@/state/terminal/utils";
import { serverMessage } from "./messages";

const session = () => useSessionStore.getState();
const written = () =>
  useTerminalStore.getState().chunks.map((chunk) => new TextDecoder().decode(chunk.data));
const output = (text: string) =>
  ({
    case: "terminalOutput",
    value: create(TerminalOutputSchema, { data: new TextEncoder().encode(text) }),
  }) as const;

function ready(phase: SessionPhase, connection: Connection) {
  const live = { ...initialSession, connection, status: create(SessionStatusSchema, { phase }) };
  return terminalReady(labView(create(SessionSchema, { id: "a1", phase }), live), live);
}

beforeEach(() => session().reset());

it("keeps the terminal's output in order", () => {
  session().receive(serverMessage(3n, output("$ ")));
  session().receive(serverMessage(4n, output("ls\n")));
  expect(written()).toEqual(["$ ", "ls\n"]);
});

it("doesn't write output twice when the socket replays it after a resync", () => {
  session().receive(serverMessage(3n, output("$ ")));
  session().receive(serverMessage(4n, output("ls\n")));
  session().forgetSeq();
  session().receive(serverMessage(3n, output("$ ")));
  session().receive(serverMessage(4n, output("ls\n")));
  session().receive(serverMessage(6n, output("pods\n")));
  expect(written()).toEqual(["$ ", "ls\n", "pods\n"]);
});

it("forgets the output when the lab closes", () => {
  session().receive(serverMessage(3n, output("$ ")));
  session().reset();
  expect(written()).toEqual([]);
});

it("keeps only the latest chunks", () => {
  let chunks = appendChunk([], { seq: 1n, data: new Uint8Array() });
  for (let seq = 2n; seq <= BigInt(keptChunks) + 5n; seq += 1n) {
    chunks = appendChunk(chunks, { seq, data: new Uint8Array() });
  }
  expect(chunks).toHaveLength(keptChunks);
  expect(chunks[0]?.seq).toBe(6n);
  expect(chunksAfter(chunks, BigInt(keptChunks) + 3n).map((chunk) => chunk.seq)).toEqual([
    BigInt(keptChunks) + 4n,
    BigInt(keptChunks) + 5n,
  ]);
});

it("takes input only while the session is live and the socket is open", () => {
  expect(ready(SessionPhase.LIVE, "open")).toBe(true);
  expect(ready(SessionPhase.LIVE, "retrying")).toBe(false);
  expect(ready(SessionPhase.RECONNECTING, "open")).toBe(false);
  expect(ready(SessionPhase.STARTING, "open")).toBe(false);
});

it("sends keystrokes as bytes and sizes as they are", () => {
  expect(terminalInput("é\r")).toEqual({
    body: { case: "terminalInput", value: { data: new Uint8Array([0xc3, 0xa9, 0x0d]) } },
  });
  expect(terminalResize({ cols: 120, rows: 9 })).toEqual({
    body: { case: "terminalResize", value: { cols: 120, rows: 9 } },
  });
  expect(sameSize({ cols: 120, rows: 9 }, { cols: 120, rows: 9 })).toBe(true);
  expect(sameSize({ cols: 120, rows: 9 }, { cols: 121, rows: 9 })).toBe(false);
  expect(sameSize(null, { cols: 120, rows: 9 })).toBe(false);
});
