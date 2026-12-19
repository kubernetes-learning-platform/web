import { create } from "@bufbuild/protobuf";
import {
  SessionPhase,
  SessionSchema,
  SessionStatusSchema,
} from "@kubernetes-learning-platform/contracts";
import { expect, it } from "vitest";
import { labView, ordinal, panelContent } from "@/app/(lab)/session/[id]/utils";
import { initialSession } from "@/state/session/constants";

function panel(phase: SessionPhase, queuePosition?: number) {
  const session = create(SessionSchema, { id: "a1", phase });
  const live = { ...initialSession, status: create(SessionStatusSchema, { phase, queuePosition }) };
  return panelContent(labView(session, live), live, false);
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

it("shows the place in the queue", () => {
  expect(panel(SessionPhase.QUEUED, 3)).toMatchObject({
    kind: "stage",
    text: { title: "You’re 3rd in the queue" },
    over: false,
  });
  expect(panel(SessionPhase.QUEUED)).toMatchObject({ text: { title: "You’re in the queue" } });
});

it("offers the way home once the session is over", () => {
  expect(panel(SessionPhase.ENDED)).toMatchObject({ over: true });
  expect(panel(SessionPhase.FAILED)).toMatchObject({ over: true });
});
