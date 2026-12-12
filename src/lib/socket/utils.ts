import { create, fromBinary, toBinary } from "@bufbuild/protobuf";
import {
  ClientMessageSchema,
  type ServerMessage,
  ServerMessageSchema,
} from "@kubernetes-learning-platform/contracts";
import { firstRetryMs, maxRetryMs } from "./constants";
import type { ClientMessageInit } from "./types";

export function socketUrl(sessionId: string): string {
  const { protocol, host } = window.location;
  const scheme = protocol === "https:" ? "wss:" : "ws:";
  return `${scheme}//${host}/ws/sessions/${encodeURIComponent(sessionId)}`;
}

export function retryDelay(attempt: number): number {
  const ceiling = Math.min(maxRetryMs, firstRetryMs * 2 ** (attempt - 1));
  return ceiling / 2 + Math.random() * (ceiling / 2);
}

export function encode(message: ClientMessageInit): Uint8Array<ArrayBuffer> {
  return new Uint8Array(toBinary(ClientMessageSchema, create(ClientMessageSchema, message)));
}

export function decode(data: unknown): ServerMessage | null {
  if (!(data instanceof ArrayBuffer)) {
    return null;
  }

  try {
    return fromBinary(ServerMessageSchema, new Uint8Array(data));
  } catch {
    return null;
  }
}

export function resync(afterSeq: bigint): ClientMessageInit {
  return { body: { case: "resync", value: { afterSeq } } };
}
