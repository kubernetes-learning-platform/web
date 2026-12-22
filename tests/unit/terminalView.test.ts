import { expect, it } from "vitest";
import { heightAfterKey, zoomShortcut } from "@/app/(lab)/session/[id]/utils";
import { initialTerminalView, terminalFontSize, terminalHeight } from "@/state/terminal/constants";
import { savedTerminalView, zoomedFontSize } from "@/state/terminal/utils";

const keys = { ctrlKey: false, metaKey: false, altKey: false };

it("changes the text size in steps and stays in its range", () => {
  const { min, initial, max, step } = terminalFontSize;
  expect(zoomedFontSize(initial, "larger")).toBe(initial + step);
  expect(zoomedFontSize(initial, "smaller")).toBe(initial - step);
  expect(zoomedFontSize(max, "larger")).toBe(max);
  expect(zoomedFontSize(min, "smaller")).toBe(min);
  expect(zoomedFontSize(max, "initial")).toBe(initial);
});

it("reads back what the browser saved", () => {
  const view = { height: 400, maximized: true, fontSize: 18 };
  expect(savedTerminalView(view)).toEqual(view);
});

it.for([undefined, null, "text", {}, { height: "400", maximized: "yes", fontSize: Number.NaN }])(
  "starts from the design's view when the browser saved %o",
  (saved) => {
    expect(savedTerminalView(saved)).toEqual(initialTerminalView);
  },
);

it("brings saved values back into their range", () => {
  expect(savedTerminalView({ height: 5000, fontSize: 1 })).toEqual({
    height: terminalHeight.max,
    maximized: false,
    fontSize: terminalFontSize.min,
  });
});

it("moves the edge with the arrow keys, Home and End", () => {
  expect(heightAfterKey("ArrowUp", 300)).toBe(300 + terminalHeight.step);
  expect(heightAfterKey("ArrowDown", 300)).toBe(300 - terminalHeight.step);
  expect(heightAfterKey("Home", 300)).toBe(terminalHeight.min);
  expect(heightAfterKey("End", 300)).toBe(terminalHeight.max);
  expect(heightAfterKey("Tab", 300)).toBeNull();
});

it.for([
  ["=", "larger"],
  ["+", "larger"],
  ["-", "smaller"],
  ["0", "initial"],
  ["c", null],
] as const)("takes Ctrl or Cmd with %s as %s", ([key, change]) => {
  expect(zoomShortcut({ ...keys, key, ctrlKey: true })).toBe(change);
  expect(zoomShortcut({ ...keys, key, metaKey: true })).toBe(change);
});

it("leaves plain keys and AltGr to the shell", () => {
  expect(zoomShortcut({ ...keys, key: "0" })).toBeNull();
  expect(zoomShortcut({ ...keys, key: "0", ctrlKey: true, altKey: true })).toBeNull();
});
