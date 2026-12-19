import type { ElkNode } from "elkjs/lib/elk-api";
import { useEffect, useState } from "react";
import type { Layout, TopologyLayout } from "@/components/topology/types";
import { layoutGraph, positionsOf } from "@/components/topology/utils";
import { elkLayout } from "@/lib/layout/elkLayout";
import type { Topology } from "@/state/topology/types";

export function useTopologyLayout(topology: Topology): TopologyLayout {
  const graph = JSON.stringify(layoutGraph(topology));
  const [layout, setLayout] = useState<Layout | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    const input: ElkNode = JSON.parse(graph);
    elkLayout(input)
      .then((result) => {
        if (current) {
          setLayout(positionsOf(result));
          setFailed(false);
        }
      })
      .catch((error: unknown) => {
        if (current) {
          console.error(error);
          setFailed(true);
        }
      });
    return () => {
      current = false;
    };
  }, [graph]);

  return { layout, failed };
}
