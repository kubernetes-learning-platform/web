import type { Entity } from "@kubernetes-learning-platform/contracts";
import { entitiesOfKind } from "./selectors";
import { useTopologyStore } from "./topologyStore";

export function useEntitiesOfKind(kind: string): readonly Entity[] {
  return useTopologyStore((store) => entitiesOfKind(store.topology, kind));
}
