import type { Edge } from "@kubernetes-learning-platform/contracts";
import { edgesOfEntity } from "@/state/topology/selectors";
import { useTopologyStore } from "@/state/topology/topologyStore";

export function useEdgesOfEntity(entityId: string): readonly Edge[] {
  return useTopologyStore((store) => edgesOfEntity(store.topology, entityId));
}
