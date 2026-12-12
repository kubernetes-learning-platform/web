import type { ElkNode } from "elkjs/lib/elk-api";
import { useEffect, useMemo, useState } from "react";
import type { Topology } from "@/state/topology/types";
import type { Layout, TopologyLayout } from "./types";
import { computeLayout, layoutGraph } from "./utils";

export function useTopologyLayout(topology: Topology): TopologyLayout {
  const graph = useMemo(() => JSON.stringify(layoutGraph(topology)), [topology]);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    const input: ElkNode = JSON.parse(graph);
    computeLayout(input)
      .then((positions) => {
        if (current) {
          setLayout(positions);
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
