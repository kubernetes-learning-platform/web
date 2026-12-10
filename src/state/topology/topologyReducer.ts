import type { TopologyDiff, TopologySnapshot } from "@kubernetes-learning-platform/contracts";
import type { Topology, TopologyMessage } from "./types";
import { patch } from "./utils";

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
