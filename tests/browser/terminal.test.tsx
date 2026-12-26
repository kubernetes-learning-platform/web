import { act, fireEvent, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { resizeSettleMs } from "@/app/(lab)/session/[id]/constants";
import { useTerminalLink } from "@/app/(lab)/session/[id]/hooks/useTerminalLink";
import { LabFrame } from "@/app/(lab)/session/[id]/LabFrame";
import { TerminalPanel } from "@/app/(lab)/session/[id]/TerminalPanel";
import { terminalInput, terminalResize } from "@/app/(lab)/session/[id]/utils";
import {
  initialTerminalView,
  terminalFontSize,
  terminalHeight,
  terminalViewKey,
} from "@/state/terminal/constants";
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";
import { renderApp } from "./app";

vi.mock("@/app/(lab)/session/[id]/XtermView", () => ({
  XtermView: () => <textarea aria-label="shell" />,
}));

const small = { cols: 80, rows: 9 };
const large = { cols: 80, rows: 20 };
const view = () => useTerminalViewStore.getState();
const handle = () => screen.getByRole("separator", { name: "Resize the terminal" });
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

function Lab() {
  const maximized = useTerminalViewStore((store) => store.maximized);
  return (
    <LabFrame
      view={null}
      maximized={maximized}
      terminal={<TerminalPanel paused={false} onInput={() => {}} onResize={() => {}} />}
    >
      <p>the diagram</p>
    </LabFrame>
  );
}

function layOut(canvas: number, terminal: number) {
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.tagName === "MAIN" ? canvas : terminal;
  });
}

beforeEach(() => {
  window.localStorage.clear();
  useTerminalViewStore.setState(initialTerminalView);
});

afterEach(() => {
  vi.useRealTimers();
});

it("resizes with the keyboard, and a double-click resets it", () => {
  layOut(500, 264);
  renderApp(<Lab />);
  fireEvent.keyDown(handle(), { key: "ArrowUp" });
  expect(view().height).toBe(264 + terminalHeight.step);
  expect(handle().getAttribute("aria-valuenow")).toBe(String(264 + terminalHeight.step));
  fireEvent.doubleClick(handle());
  expect(view().height).toBe(terminalHeight.initial);
});

it("leaves room for the diagram", () => {
  layOut(260, 264);
  renderApp(<Lab />);
  fireEvent.keyDown(handle(), { key: "End" });
  expect(view().height).toBe(364);
});

it("hides the diagram while maximized and brings the same one back", () => {
  renderApp(<Lab />);
  const diagram = screen.getByText("the diagram");
  press("Maximize the terminal");
  expect(diagram.closest("main")?.style.display).toBe("none");
  expect(screen.queryByRole("separator")).toBeNull();
  press("Restore the terminal");
  expect(diagram.closest("main")?.style.display).toBe("");
  expect(screen.getByText("the diagram")).toBe(diagram);
});

it("changes the text size with the buttons and the shortcuts, and not the page's", () => {
  renderApp(<Lab />);
  const { initial, step } = terminalFontSize;
  press("Make the text larger");
  expect(view().fontSize).toBe(initial + step);
  const terminal = screen.getByRole("region", { name: "Terminal" });
  expect(fireEvent.keyDown(terminal, { key: "-", ctrlKey: true })).toBe(false);
  expect(fireEvent.keyDown(terminal, { key: "-", metaKey: true })).toBe(false);
  expect(view().fontSize).toBe(initial - step);
  press(/^Reset the text size/);
  expect(view().fontSize).toBe(initial);
  expect(fireEvent.keyDown(terminal, { key: "-" })).toBe(true);
  expect(view().fontSize).toBe(initial);
});

it("remembers the view in the browser", async () => {
  view().resize(400);
  view().zoom("larger");
  view().toggleMaximized();
  const saved = window.localStorage.getItem(terminalViewKey) ?? "";
  useTerminalViewStore.setState(initialTerminalView);
  window.localStorage.setItem(terminalViewKey, saved);
  await useTerminalViewStore.persist.rehydrate();
  expect(view()).toMatchObject({
    height: 400,
    maximized: true,
    fontSize: terminalFontSize.initial + terminalFontSize.step,
  });
});

it("sends one size for a change that takes many steps", () => {
  vi.useFakeTimers();
  const send = vi.fn();
  const { result } = renderHook(() => useTerminalLink(send, true));
  act(() => result.current.onResize(small));
  expect(send.mock.calls).toEqual([[terminalResize(small)]]);
  send.mockClear();
  for (let rows = 10; rows <= large.rows; rows += 1) {
    act(() => result.current.onResize({ cols: 80, rows }));
  }
  expect(send).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(resizeSettleMs));
  expect(send.mock.calls).toEqual([[terminalResize(large)]]);
});

it("sends a size that is still settling before what the learner types, and only once", () => {
  vi.useFakeTimers();
  const send = vi.fn();
  const { result } = renderHook(() => useTerminalLink(send, true));
  act(() => result.current.onResize(small));
  act(() => result.current.onResize(large));
  act(() => result.current.onInput("ls"));
  act(() => vi.advanceTimersByTime(resizeSettleMs));
  expect(send.mock.calls).toEqual([
    [terminalResize(small)],
    [terminalResize(large)],
    [terminalInput("ls")],
  ]);
  act(() => result.current.onResize(small));
  act(() => vi.advanceTimersByTime(resizeSettleMs));
  expect(send).toHaveBeenLastCalledWith(terminalResize(small));
});

it("holds the size while the terminal is paused and sends the latest once it's back", () => {
  vi.useFakeTimers();
  const send = vi.fn();
  const { result, rerender } = renderHook(({ ready }) => useTerminalLink(send, ready), {
    initialProps: { ready: true },
  });
  act(() => result.current.onResize(small));
  act(() => result.current.onResize(large));
  rerender({ ready: false });
  act(() => vi.advanceTimersByTime(resizeSettleMs));
  expect(send).toHaveBeenCalledTimes(1);
  rerender({ ready: true });
  expect(send.mock.calls.at(-1)).toEqual([terminalResize(large)]);
  expect(send).toHaveBeenCalledTimes(2);
});
