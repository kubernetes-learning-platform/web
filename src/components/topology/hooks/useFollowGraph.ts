import type { ReactFlowInstance, Viewport } from "@xyflow/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { fitOptions, refitDuration } from "@/components/topology/constants";
import type {
  FlowGraph,
  FollowGraph,
  Layout,
  TopologyFlowEdge,
  TopologyFlowNode,
} from "@/components/topology/types";
import { boundsOf, contains, visibleArea } from "@/components/topology/utils";

export function useFollowGraph(
  graph: FlowGraph | null,
  layout: Layout | null,
  systemPods: boolean,
): FollowGraph {
  const boxElement = useRef<HTMLDivElement | null>(null);
  const flowRef = useRef<ReactFlowInstance<TopologyFlowNode, TopologyFlowEdge> | null>(null);
  const hiddenAtRef = useRef<Viewport | null>(null);
  const drawnRef = useRef({ layout, systemPods });
  const [moved, setMoved] = useState(false);

  const comeBack = useEffectEvent(() => {
    if (moved && hiddenAtRef.current) {
      void flowRef.current?.setViewport(hiddenAtRef.current);
    }
  });

  useEffect(() => comeBack(), []);

  useEffect(() => {
    const drawn = drawnRef.current;
    const switched = drawn.systemPods !== systemPods;
    if (!switched || drawn.layout !== layout) {
      drawnRef.current = { layout, systemPods };
    }

    const flow = flowRef.current;
    const box = boxElement.current;
    const bounds = graph && boundsOf(graph.nodes);
    if (!bounds || !flow || !box || moved) {
      return;
    }
    const view = visibleArea(flow.getViewport(), box.clientWidth, box.clientHeight);
    if (!contains(view, bounds) || (switched && drawn.layout !== layout)) {
      flow.fitView({ ...fitOptions, duration: refitDuration });
    }
  }, [graph, layout, systemPods, moved]);

  return {
    following: !moved,
    boxRef: (box) => {
      boxElement.current = box;
      if (!box) {
        return;
      }
      const observer = new ResizeObserver(() => {
        if (!moved) {
          flowRef.current?.fitView(fitOptions);
        }
      });
      observer.observe(box);
      return () => {
        observer.disconnect();
        hiddenAtRef.current = flowRef.current?.getViewport() ?? null;
        boxElement.current = null;
      };
    },
    onInit: (flow) => {
      flowRef.current = flow;
    },
    onMoveStart: (event) => {
      if (event) {
        setMoved(true);
      }
    },
  };
}
