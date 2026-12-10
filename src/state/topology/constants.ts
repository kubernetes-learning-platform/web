import type { Edge, Entity } from "@kubernetes-learning-platform/contracts";
import type { Topology } from "./types";

export const emptyTopology: Topology = {
  revision: null,
  entities: new Map(),
  edges: new Map(),
  needsResync: false,
};

export const noEntities: readonly Entity[] = [];

export const noEdges: readonly Edge[] = [];
