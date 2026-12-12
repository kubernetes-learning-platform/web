import type { ElkNode } from "elkjs/lib/elk-api";
import { useEffect, useMemo, useState } from "react";
import type { Topology } from "@/state/topology/types";
import type { Layout } from "./types";
import { computeLayout, layoutGraph } from "./utils";

export function useTopologyLayout(topology: Topology): Layout | null {
  const graph = useMemo(() => JSON.stringify(layoutGraph(topology)), [topology]);
  const [layout, setLayout] = useState<Layout | null>(null);

  useEffect(() => {
    let current = true;
    const input: ElkNode = JSON.parse(graph);
    computeLayout(input)
      .then((positions) => {
        if (current) {
          setLayout(positions);
        }
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [graph]);

  return layout;
}
