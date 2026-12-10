import type { Edge, Entity } from "@kubernetes-learning-platform/contracts";
import { noEdges, noEntities } from "./constants";
import type { Topology } from "./types";
import { groupedBy } from "./utils";

const entitiesByKind = groupedBy<Entity>((entity) => [entity.kind]);

const edgesByEntity = groupedBy<Edge>((edge) =>
  edge.toId && edge.toId !== edge.fromId ? [edge.fromId, edge.toId] : [edge.fromId],
);

export function entitiesOfKind(topology: Topology, kind: string): readonly Entity[] {
  return entitiesByKind(topology.entities).get(kind) ?? noEntities;
}

export function edgesOfEntity(topology: Topology, entityId: string): readonly Edge[] {
  return edgesByEntity(topology.edges).get(entityId) ?? noEdges;
}
