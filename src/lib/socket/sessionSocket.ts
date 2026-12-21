import { finalCloseCodes, normalClose, silenceMs } from "./constants";
import type { SessionSocket, SocketEvents } from "./types";
import { decode, encode, retryDelay, socketUrl } from "./utils";

export function openSessionSocket(sessionId: string, events: SocketEvents): SessionSocket {
  let socket: WebSocket | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let silence: ReturnType<typeof setTimeout> | undefined;
  let attempt = 0;
  let stopped = false;

  function connect() {
    timer = undefined;
    const current = new WebSocket(socketUrl(sessionId));
    current.binaryType = "arraybuffer";
    socket = current;
    expectMessage();

    current.onopen = () => {
      attempt = 0;
      events.onOpen();
    };

    current.onmessage = (event) => {
      if (socket !== current) {
        return;
      }
      expectMessage();
      const message = decode(event.data);
      if (message) {
        events.onMessage(message);
      }
    };

    current.onclose = (event) => {
      if (socket !== current || stopped) {
        return;
      }

      if (finalCloseCodes.has(event.code)) {
        stop();
        events.onStop(event.code);
        return;
      }

      drop();
    };
  }

  function expectMessage() {
    clearTimeout(silence);
    silence = setTimeout(drop, silenceMs);
  }

  function drop() {
    if (!socket) {
      return;
    }

    const dropped = socket;
    socket = null;
    clearTimeout(silence);
    dropped.close(normalClose);
    attempt += 1;
    events.onRetry(attempt);
    timer = setTimeout(connect, retryDelay(attempt));
  }

  function reopen() {
    if (stopped) {
      return;
    }

    const previous = socket;
    clearTimeout(timer);
    connect();
    previous?.close(normalClose);
  }

  function stop() {
    stopped = true;
    clearTimeout(timer);
    clearTimeout(silence);
    window.removeEventListener("offline", drop);
    window.removeEventListener("online", reopen);
    socket = null;
  }

  window.addEventListener("offline", drop);
  window.addEventListener("online", reopen);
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

    reopen,

    close: () => {
      const open = socket;
      stop();
      open?.close(normalClose);
    },
  };
}
