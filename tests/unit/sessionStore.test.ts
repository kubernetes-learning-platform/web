import { create } from "@bufbuild/protobuf";
import { SessionPhase, SessionStatusSchema } from "@kubernetes-learning-platform/contracts";
import { beforeEach, expect, it } from "vitest";
import { useSessionStore } from "@/state/session/sessionStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { entity, serverMessage, snapshot } from "./messages";

const store = () => useSessionStore.getState();
const status = (phase: SessionPhase) =>
  ({ case: "sessionStatus", value: create(SessionStatusSchema, { phase }) }) as const;

beforeEach(() => store().reset());

it("applies each numbered message once", () => {
  store().receive(serverMessage(2n, status(SessionPhase.LIVE)));
  store().receive(serverMessage(2n, status(SessionPhase.ENDED)));
  store().receive(serverMessage(1n, status(SessionPhase.FAILED)));
  expect(store().status?.phase).toBe(SessionPhase.LIVE);
  expect(store().lastSeq).toBe(2n);
});

it("always applies a message for this socket only, with seq 0", () => {
  store().receive(serverMessage(5n, status(SessionPhase.LIVE)));
  store().receive(serverMessage(0n, status(SessionPhase.RECONNECTING)));
  expect(store().status?.phase).toBe(SessionPhase.RECONNECTING);
  expect(store().lastSeq).toBe(5n);
});

it("takes an old snapshot again once the last seq is forgotten", () => {
  const message = serverMessage(3n, snapshot({ revision: 9n, entities: [entity("Node", "cp")] }));
  store().receive(serverMessage(8n, status(SessionPhase.LIVE)));
  store().receive(message);
  expect(useTopologyStore.getState().topology.revision).toBeNull();
  store().forgetSeq();
  store().receive(message);
  expect(useTopologyStore.getState().topology.revision).toBe(9n);
});

it("remembers when the link was first lost", () => {
  store().retrying(1);
  const { lostAt } = store();
  store().retrying(2);
  expect(store()).toMatchObject({ connection: "retrying", attempt: 2, lostAt });
  store().opened();
  expect(store().lostAt).toBeNull();
});
