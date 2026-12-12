import type { MessageInitShape } from "@bufbuild/protobuf";
import type { ClientMessageSchema, ServerMessage } from "@kubernetes-learning-platform/contracts";

export type ClientMessageInit = MessageInitShape<typeof ClientMessageSchema>;

export type SocketEvents = {
  onOpen: () => void;
  onMessage: (message: ServerMessage) => void;
  onRetry: (attempt: number) => void;
  onStop: (code: number) => void;
};

export type SessionSocket = {
  send: (message: ClientMessageInit) => void;
  retryNow: () => void;
  reopen: () => void;
  close: () => void;
};
