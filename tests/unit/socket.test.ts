import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { silenceMs } from "@/lib/socket/constants";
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

let page: EventTarget;

const events = { onOpen: vi.fn(), onMessage: vi.fn(), onRetry: vi.fn(), onStop: vi.fn() };

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  FakeSocket.opened = [];
  vi.stubGlobal("WebSocket", FakeSocket);
  page = new EventTarget();
  vi.stubGlobal(
    "window",
    Object.assign(page, { location: { protocol: "https:", host: "kubelab.example" } }),
  );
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

  it("replaces a socket that goes silent", () => {
    openSessionSocket("a1", events);
    const [silent] = FakeSocket.opened;
    silent?.onopen?.();
    vi.advanceTimersByTime(silenceMs);
    expect(events.onRetry).toHaveBeenCalledWith(1);
    expect(silent?.close).toHaveBeenCalledWith(1000);
    vi.advanceTimersByTime(500);
    expect(FakeSocket.opened).toHaveLength(2);
  });

  it("replaces a socket that never opens", () => {
    openSessionSocket("a1", events);
    vi.advanceTimersByTime(silenceMs + 500);
    expect(FakeSocket.opened).toHaveLength(2);
  });

  it("keeps a socket that has only heartbeats", () => {
    openSessionSocket("a1", events);
    const [quiet] = FakeSocket.opened;
    quiet?.onopen?.();
    for (let beat = 0; beat < 10; beat += 1) {
      vi.advanceTimersByTime(silenceMs - 1);
      quiet?.onmessage?.({ data: new ArrayBuffer(0) });
    }
    expect(FakeSocket.opened).toHaveLength(1);
    expect(events.onRetry).not.toHaveBeenCalled();
  });

  it("reports a drop as soon as the browser goes offline, once", () => {
    openSessionSocket("a1", events);
    FakeSocket.opened[0]?.onopen?.();
    page.dispatchEvent(new Event("offline"));
    expect(events.onRetry).toHaveBeenCalledWith(1);
    page.dispatchEvent(new Event("offline"));
    FakeSocket.opened[0]?.onclose?.({ code: 1006 });
    expect(events.onRetry).toHaveBeenCalledTimes(1);
  });

  it("connects at once when the browser comes back online", () => {
    openSessionSocket("a1", events);
    const [old] = FakeSocket.opened;
    old?.onopen?.();
    page.dispatchEvent(new Event("online"));
    expect(FakeSocket.opened).toHaveLength(2);
    expect(old?.close).toHaveBeenCalledWith(1000);
    FakeSocket.opened[1]?.onclose?.({ code: 1006 });
    page.dispatchEvent(new Event("online"));
    expect(FakeSocket.opened).toHaveLength(3);
    vi.advanceTimersByTime(500);
    expect(FakeSocket.opened).toHaveLength(3);
  });

  it.for(["closed by the page", "stopped for good"])("stays quiet once it's %s", (how) => {
    const socket = openSessionSocket("a1", events);
    if (how === "closed by the page") {
      socket.close();
    } else {
      FakeSocket.opened[0]?.onclose?.({ code: 1008 });
    }
    page.dispatchEvent(new Event("offline"));
    page.dispatchEvent(new Event("online"));
    vi.advanceTimersByTime(silenceMs * 2);
    expect(FakeSocket.opened).toHaveLength(1);
    expect(events.onRetry).not.toHaveBeenCalled();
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
