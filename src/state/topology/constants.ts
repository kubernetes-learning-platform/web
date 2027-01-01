import type { Edge, Entity } from "@kubernetes-learning-platform/contracts";
import type { DiagramView, Topology } from "./types";

export const emptyTopology: Topology = {
  revision: null,
  entities: new Map(),
  edges: new Map(),
  needsResync: false,
};

export const initialDiagramView: DiagramView = { systemPods: false };

export const diagramViewKey = "kubelab-diagram";

export const noEntities: readonly Entity[] = [];

export const noEdges: readonly Edge[] = [];
