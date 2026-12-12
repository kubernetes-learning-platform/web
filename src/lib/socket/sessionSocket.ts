import { finalCloseCodes, normalClose } from "./constants";
import type { SessionSocket, SocketEvents } from "./types";
import { decode, encode, retryDelay, socketUrl } from "./utils";

export function openSessionSocket(sessionId: string, events: SocketEvents): SessionSocket {
  let socket: WebSocket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let stopped = false;

  function connect() {
    timer = undefined;
    const current = new WebSocket(socketUrl(sessionId));
    current.binaryType = "arraybuffer";
    socket = current;

    current.onopen = () => {
      attempt = 0;
      events.onOpen();
    };

    current.onmessage = (event) => {
      if (socket !== current) {
        return;
      }
      const message = decode(event.data);
      if (message) {
        events.onMessage(message);
      }
    };

    current.onclose = (event) => {
      if (socket !== current || stopped) {
        return;
      }

      socket = null;
      if (finalCloseCodes.has(event.code)) {
        stopped = true;
        events.onStop(event.code);
        return;
      }

      attempt += 1;
      events.onRetry(attempt);
      timer = setTimeout(connect, retryDelay(attempt));
    };
  }

  connect();

  return {
    send: (message) => {
      if (socket?.readyState === WebSocket.OPEN) {
        socket.send(encode(message));
      }
    },

    retryNow: () => {
      if (!stopped && timer !== undefined) {
        clearTimeout(timer);
        connect();
      }
    },

    reopen: () => {
      if (stopped) {
        return;
      }
      const previous = socket;
      clearTimeout(timer);
      connect();
      previous?.close(normalClose);
    },

    close: () => {
      stopped = true;
      clearTimeout(timer);
      socket?.close(normalClose);
      socket = null;
    },
  };
}
