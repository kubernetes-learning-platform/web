import type { Edge, Entity, ServerMessage } from "@kubernetes-learning-platform/contracts";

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

export type TopologyStore = {
  topology: Topology;
  apply: (message: TopologyMessage) => void;
  reset: () => void;
};

export type DiagramView = {
  systemPods: boolean;
};

export type DiagramViewStore = DiagramView & {
  toggleSystemPods: () => void;
};

export type Groups<T> = ReadonlyMap<string, readonly T[]>;
