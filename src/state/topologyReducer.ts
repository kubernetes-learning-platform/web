import type {
  Edge,
  Entity,
  ServerMessage,
  TopologyDiff,
  TopologySnapshot,
} from "@kubernetes-learning-platform/contracts";

export type TopologyMessage = Extract<
  ServerMessage["body"],
  { case: "topologySnapshot" | "topologyDiff" }
>;

export type Topology = {
  readonly revision: bigint | null;
  readonly entities: ReadonlyMap<string, Entity>;
  readonly edges: ReadonlyMap<string, Edge>;
  readonly needsResync: boolean;
};

export const emptyTopology: Topology = {
  revision: null,
  entities: new Map(),
  edges: new Map(),
  needsResync: false,
};

export function isTopologyMessage(body: ServerMessage["body"]): body is TopologyMessage {
  return body.case === "topologySnapshot" || body.case === "topologyDiff";
}

export function applyTopology(topology: Topology, message: TopologyMessage): Topology {
  switch (message.case) {
    case "topologySnapshot":
      return fromSnapshot(message.value);
    case "topologyDiff":
      return applyDiff(topology, message.value);
  }
}

function fromSnapshot(snapshot: TopologySnapshot): Topology {
  return {
    revision: snapshot.revision,
    entities: new Map(snapshot.entities.map((entity) => [entity.id, entity])),
    edges: new Map(snapshot.edges.map((edge) => [edge.id, edge])),
    needsResync: false,
  };
}

function applyDiff(topology: Topology, diff: TopologyDiff): Topology {
  if (topology.needsResync) {
    return topology;
  }

  if (topology.revision !== null && diff.toRevision <= topology.revision) {
    return topology;
  }

  if (diff.fromRevision !== topology.revision) {
    return { ...topology, needsResync: true };
  }

  return {
    revision: diff.toRevision,
    entities: patch(topology.entities, diff.removedEntityIds, diff.upsertedEntities),
    edges: patch(topology.edges, diff.removedEdgeIds, diff.upsertedEdges),
    needsResync: false,
  };
}

function patch<T extends { id: string }>(
  current: ReadonlyMap<string, T>,
  removedIds: readonly string[],
  upserted: readonly T[],
): ReadonlyMap<string, T> {
  if (removedIds.length === 0 && upserted.length === 0) {
    return current;
  }

  const next = new Map(current);
  for (const id of removedIds) {
    next.delete(id);
  }
  for (const item of upserted) {
    next.set(item.id, item);
  }
  return next;
}
