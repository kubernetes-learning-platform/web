import type { Entity } from "@kubernetes-learning-platform/contracts";
import { entitiesOfKind } from "@/state/topology/selectors";
import { useTopologyStore } from "@/state/topology/topologyStore";

export function useEntitiesOfKind(kind: string): readonly Entity[] {
  return useTopologyStore((store) => entitiesOfKind(store.topology, kind));
}
