import { create } from "@bufbuild/protobuf";
import {
  SessionPhase,
  SessionSchema,
  SessionStatusSchema,
  StartingStep,
} from "@kubernetes-learning-platform/contracts";
import { expect, it } from "vitest";
import {
  labView,
  ordinal,
  panelContent,
  queueHeading,
  startingLines,
} from "@/app/(lab)/session/[id]/utils";
import { initialSession } from "@/state/session/constants";

function view(
  phase: SessionPhase,
  status: { queuePosition?: number; startingStep?: StartingStep } = {},
  scenarioId?: string,
) {
  const session = create(SessionSchema, { id: "a1", phase, scenarioId });
  const live = { ...initialSession, status: create(SessionStatusSchema, { phase, ...status }) };
  return { view: labView(session, live), live };
}

function panel(phase: SessionPhase, queuePosition?: number) {
  const { view: lab, live } = view(phase, { queuePosition });
  return panelContent(lab, live, false);
}

function lineStates(step: StartingStep | undefined, scenario = false) {
  return startingLines(step, scenario).map((line) => `${line.state}: ${line.label}`);
}

it.for([
  [1, "1st"],
  [2, "2nd"],
  [3, "3rd"],
  [4, "4th"],
  [11, "11th"],
  [12, "12th"],
  [13, "13th"],
  [21, "21st"],
  [102, "102nd"],
] as const)("writes %i as %s", ([position, text]) => {
  expect(ordinal(position)).toBe(text);
});

it("counts the place in the queue from the sessions ahead", () => {
  expect(panel(SessionPhase.QUEUED, 2)).toEqual({ kind: "queued", place: 3 });
  expect(panel(SessionPhase.QUEUED, 0)).toEqual({ kind: "queued", place: 1 });
  expect(panel(SessionPhase.QUEUED)).toEqual({ kind: "queued", place: null });
  expect(queueHeading(3)).toBe("You’re 3rd in the queue");
  expect(queueHeading(1)).toBe("You’re 1st in the queue");
  expect(queueHeading(null)).toBe("You’re in the queue");
});

it("shows the place and the step in the toolbar", () => {
  expect(view(SessionPhase.QUEUED, { queuePosition: 0 }).view.detail).toBe("position 1");
  expect(view(SessionPhase.QUEUED).view.detail).toBeNull();
  expect(
    view(SessionPhase.STARTING, { startingStep: StartingStep.JOINING_WORKERS }).view.detail,
  ).toBe("step 3 of 3");
  expect(
    view(SessionPhase.STARTING, { startingStep: StartingStep.JOINING_WORKERS }, "ingress").view
      .detail,
  ).toBe("step 3 of 4");
});

it("folds waiting for and connecting to the sandbox into creating the nodes", () => {
  for (const step of [
    undefined,
    StartingStep.UNSPECIFIED,
    StartingStep.WAITING_FOR_SANDBOX,
    StartingStep.CONNECTING,
    StartingStep.CREATING_NODES,
  ]) {
    expect(lineStates(step)).toEqual([
      "now: Creating 3 nodes",
      "next: Starting the control plane",
      "next: Workers w1 and w2 joining",
    ]);
  }
});

it("marks the steps before the current one done", () => {
  expect(lineStates(StartingStep.STARTING_CONTROL_PLANE)).toEqual([
    "done: 3 nodes created",
    "now: Starting the control plane",
    "next: Workers w1 and w2 joining",
  ]);
  expect(lineStates(StartingStep.JOINING_WORKERS, true)).toEqual([
    "done: 3 nodes created",
    "done: Control plane ready",
    "now: Workers w1 and w2 joining",
    "next: Scenario setup",
  ]);
  expect(lineStates(StartingStep.APPLYING_SCENARIO, true).at(-1)).toBe("now: Scenario setup");
});

it("shows the steps while the session starts", () => {
  expect(panel(SessionPhase.STARTING)).toMatchObject({ kind: "starting" });
});

it("offers the way home once the session is over", () => {
  expect(panel(SessionPhase.ENDED)).toMatchObject({ over: true });
  expect(panel(SessionPhase.FAILED)).toMatchObject({ over: true });
});
