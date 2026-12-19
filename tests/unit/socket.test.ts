import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openSessionSocket } from "@/lib/socket/sessionSocket";
import { retryDelay } from "@/lib/socket/utils";

class FakeSocket {
  static readonly OPEN = 1;
  static opened: FakeSocket[] = [];
  readyState = 0;
  onopen: (() => void) | null = null;
  onmessage: ((event: { data: unknown }) => void) | null = null;
  onclose: ((event: { code: number }) => void) | null = null;
  readonly close = vi.fn();

  constructor(readonly url: string) {
    FakeSocket.opened.push(this);
  }
}

const events = { onOpen: vi.fn(), onMessage: vi.fn(), onRetry: vi.fn(), onStop: vi.fn() };

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  FakeSocket.opened = [];
  vi.stubGlobal("WebSocket", FakeSocket);
  vi.stubGlobal("window", { location: { protocol: "https:", host: "kubelab.example" } });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("openSessionSocket", () => {
  it("opens the session's address over wss", () => {
    openSessionSocket("a 1", events);
    expect(FakeSocket.opened[0]?.url).toBe("wss://kubelab.example/ws/sessions/a%201");
  });

  it("reconnects after a drop", () => {
    openSessionSocket("a1", events);
    FakeSocket.opened[0]?.onclose?.({ code: 1006 });
    expect(events.onRetry).toHaveBeenCalledWith(1);
    vi.advanceTimersByTime(500);
    expect(FakeSocket.opened).toHaveLength(2);
  });

  it.for([1000, 1003, 1008, 1009])("stops for good on %i", (code) => {
    openSessionSocket("a1", events);
    FakeSocket.opened[0]?.onclose?.({ code });
    vi.advanceTimersByTime(60_000);
    expect(events.onStop).toHaveBeenCalledWith(code);
    expect(events.onRetry).not.toHaveBeenCalled();
    expect(FakeSocket.opened).toHaveLength(1);
  });

  it("swaps sockets on reopen without reporting a drop", () => {
    const socket = openSessionSocket("a1", events);
    const [old] = FakeSocket.opened;
    socket.reopen();
    old?.onclose?.({ code: 1000 });
    expect(FakeSocket.opened).toHaveLength(2);
    expect(old?.close).toHaveBeenCalledWith(1000);
    expect(events.onStop).not.toHaveBeenCalled();
  });
});

describe("retryDelay", () => {
  it("doubles from half a second up to 15 seconds, with jitter", () => {
    for (const [attempt, ceiling] of [
      [1, 500],
      [2, 1000],
      [5, 8000],
      [6, 15_000],
      [40, 15_000],
    ] as const) {
      const delay = retryDelay(attempt);
      expect(delay).toBeGreaterThanOrEqual(ceiling / 2);
      expect(delay).toBeLessThanOrEqual(ceiling);
    }
  });
});
