import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, expect, it } from "vitest";
import { SystemPodsSwitch } from "@/components/topology/SystemPodsSwitch";
import { diagramViewKey, initialDiagramView } from "@/state/topology/constants";
import { useDiagramViewStore } from "@/state/topology/diagramViewStore";
import { renderApp } from "./app";

beforeEach(() => {
  window.localStorage.clear();
  useDiagramViewStore.setState(initialDiagramView);
});

it("hides the system pods until asked, and remembers the choice", () => {
  renderApp(<SystemPodsSwitch />);
  const button = screen.getByRole("button", { name: "System pods", pressed: false });
  fireEvent.click(button);
  expect(screen.getByRole("button", { name: "System pods", pressed: true })).toBe(button);
  expect(window.localStorage.getItem(diagramViewKey)).toContain('"systemPods":true');
});
