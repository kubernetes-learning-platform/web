import type { Edge } from "@kubernetes-learning-platform/contracts";
import { edgesOfEntity } from "./selectors";
import { useTopologyStore } from "./topologyStore";

export function useEdgesOfEntity(entityId: string): readonly Edge[] {
  return useTopologyStore((store) => edgesOfEntity(store.topology, entityId));
}
