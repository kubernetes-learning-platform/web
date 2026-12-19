import { create, type MessageInitShape } from "@bufbuild/protobuf";
import {
  EdgeSchema,
  EdgeState,
  EdgeType,
  type Entity,
  EntitySchema,
  Health,
  type ServerMessage,
  ServerMessageSchema,
  TopologyDiffSchema,
  TopologySnapshotSchema,
} from "@kubernetes-learning-platform/contracts";
import type { TopologyMessage } from "@/state/topology/types";

export function entity(kind: string, name: string, health = Health.OK, reason = ""): Entity {
  return create(EntitySchema, {
    id: name,
    kind,
    name,
    status: { health, phase: "Running", reason },
  });
}

export function runsOn(pod: string, node: string) {
  return create(EdgeSchema, {
    id: `runs_on:${pod}:${node}`,
    type: EdgeType.RUNS_ON,
    fromId: pod,
    toId: node,
    state: EdgeState.OK,
  });
}

export function snapshot(init: MessageInitShape<typeof TopologySnapshotSchema>): TopologyMessage {
  return { case: "topologySnapshot", value: create(TopologySnapshotSchema, init) };
}

export function diff(init: MessageInitShape<typeof TopologyDiffSchema>): TopologyMessage {
  return { case: "topologyDiff", value: create(TopologyDiffSchema, init) };
}

export function serverMessage(seq: bigint, body: ServerMessage["body"]): ServerMessage {
  return create(ServerMessageSchema, { seq, body });
}
