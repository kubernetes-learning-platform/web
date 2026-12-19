import type { ReactFlowInstance } from "@xyflow/react";
import { useEffect, useRef } from "react";
import { fitOptions, refitDuration } from "@/components/topology/constants";
import type {
  FlowGraph,
  FollowGraph,
  TopologyFlowEdge,
  TopologyFlowNode,
} from "@/components/topology/types";
import { boundsOf, contains, visibleArea } from "@/components/topology/utils";

export function useFollowGraph(graph: FlowGraph | null): FollowGraph {
  const boxElement = useRef<HTMLDivElement | null>(null);
  const flowRef = useRef<ReactFlowInstance<TopologyFlowNode, TopologyFlowEdge> | null>(null);
  const movedRef = useRef(false);

  useEffect(() => {
    const flow = flowRef.current;
    const box = boxElement.current;
    const bounds = graph && boundsOf(graph.nodes);
    if (!bounds || !flow || !box || movedRef.current) {
      return;
    }
    const view = visibleArea(flow.getViewport(), box.clientWidth, box.clientHeight);
    if (!contains(view, bounds)) {
      flow.fitView({ ...fitOptions, duration: refitDuration });
    }
  }, [graph]);

  return {
    boxRef: (box) => {
      boxElement.current = box;
      if (!box) {
        return;
      }
      const observer = new ResizeObserver(() => {
        if (!movedRef.current) {
          flowRef.current?.fitView(fitOptions);
        }
      });
      observer.observe(box);
      return () => {
        observer.disconnect();
        boxElement.current = null;
      };
    },
    onInit: (flow) => {
      flowRef.current = flow;
    },
    onMoveStart: (event) => {
      if (event) {
        movedRef.current = true;
      }
    },
  };
}
