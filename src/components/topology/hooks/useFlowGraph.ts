import { useState } from "react";
import type { FlowGraph, Layout } from "@/components/topology/types";
import { flowGraph, keepsUnchanged } from "@/components/topology/utils";
import type { Topology } from "@/state/topology/types";

export function useFlowGraph(
  topology: Topology,
  layout: Layout | null,
  arrowColor: string,
): FlowGraph | null {
  const [keepUnchanged] = useState(keepsUnchanged);
  return layout ? keepUnchanged(flowGraph(topology, layout, arrowColor)) : null;
}
