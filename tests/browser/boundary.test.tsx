import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { PanelBoundary } from "@/components/error/PanelBoundary";
import { renderApp } from "./app";

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const panel = { broken: true };

function Panel() {
  if (panel.broken) {
    throw new Error("broken");
  }
  return <p>the diagram</p>;
}

it("keeps the rest of the lab when one panel crashes, and draws the panel again on request", () => {
  renderApp(
    <>
      <p>the toolbar</p>
      <PanelBoundary text="The diagram couldn’t be drawn.">
        <Panel />
      </PanelBoundary>
    </>,
  );
  expect(screen.getByText("the toolbar")).toBeDefined();
  expect(screen.getByText("The diagram couldn’t be drawn.")).toBeDefined();
  panel.broken = false;
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText("the diagram")).toBeDefined();
});
