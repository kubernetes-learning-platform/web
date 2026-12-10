import type { Edge, Entity } from "@kubernetes-learning-platform/contracts";
import { create } from "zustand";
import {
  applyTopology,
  emptyTopology,
  type Topology,
  type TopologyMessage,
} from "./topologyReducer";

type TopologyStore = {
  topology: Topology;
  apply: (message: TopologyMessage) => void;
  reset: () => void;
};

export const useTopologyStore = create<TopologyStore>()((set) => ({
  topology: emptyTopology,

  apply: (message) =>
    set((store) => {
      const topology = applyTopology(store.topology, message);
      return topology === store.topology ? store : { topology };
    }),

  reset: () => set({ topology: emptyTopology }),
}));

type Groups<T> = ReadonlyMap<string, readonly T[]>;

const noEntities: readonly Entity[] = [];
const noEdges: readonly Edge[] = [];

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

export function useEntitiesOfKind(kind: string): readonly Entity[] {
  return useTopologyStore((store) => entitiesOfKind(store.topology, kind));
}

export function useEdgesOfEntity(entityId: string): readonly Edge[] {
  return useTopologyStore((store) => edgesOfEntity(store.topology, entityId));
}

function groupedBy<T>(keysOf: (item: T) => readonly string[]) {
  const cache = new WeakMap<ReadonlyMap<string, T>, Groups<T>>();
  let latest: Groups<T> = new Map();

  return (items: ReadonlyMap<string, T>): Groups<T> => {
    const cached = cache.get(items);
    if (cached) {
      return cached;
    }

    const lists = new Map<string, T[]>();
    for (const item of items.values()) {
      for (const key of keysOf(item)) {
        const list = lists.get(key);
        if (list) {
          list.push(item);
        } else {
          lists.set(key, [item]);
        }
      }
    }

    const groups = new Map<string, readonly T[]>();
    for (const [key, list] of lists) {
      const before = latest.get(key);
      groups.set(key, before && sameItems(before, list) ? before : list);
    }

    cache.set(items, groups);
    latest = groups;
    return groups;
  };
}

function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}
