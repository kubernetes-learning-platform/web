import "@xyflow/react/dist/base.css";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { Background, BackgroundVariant, ReactFlow } from "@xyflow/react";
import { useMemo } from "react";
import { Loading } from "@/components/page/Loading";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { BoxNode } from "./BoxNode";
import { fitOptions, staleOpacity, zoom } from "./constants";
import { useFollowGraph } from "./hooks/useFollowGraph";
import { useTopologyLayout } from "./hooks/useTopologyLayout";
import { LaneNode } from "./LaneNode";
import { LayoutNotice } from "./LayoutNotice";
import { MissingNode } from "./MissingNode";
import { PodNode } from "./PodNode";
import { TopologyEdge } from "./TopologyEdge";
import type { TopologyCanvasProps } from "./types";
import { flowGraph } from "./utils";

export function TopologyCanvas({ stale }: TopologyCanvasProps) {
  const theme = useTheme();
  const topology = useTopologyStore((store) => store.topology);
  const { layout, failed } = useTopologyLayout(topology);
  const arrowColor = theme.palette.line.edge;
  const graph = useMemo(
    () => (layout ? flowGraph(topology, layout, arrowColor) : null),
    [topology, layout, arrowColor],
  );
  const nodeTypes = useMemo(
    () => ({ lane: LaneNode, pod: PodNode, box: BoxNode, missing: MissingNode }),
    [],
  );
  const edgeTypes = useMemo(() => ({ topology: TopologyEdge }), []);
  const { boxRef, onInit, onMoveStart } = useFollowGraph(graph);

  if (!graph) {
    return failed ? <LayoutNotice overDiagram={false} /> : <Loading />;
  }

  return (
    <Box
      ref={boxRef}
      aria-label="Cluster diagram"
      aria-busy={stale}
      sx={{
        position: "absolute",
        inset: 0,
        "& .react-flow": { colorScheme: "dark" },
        "& .react-flow__viewport": { opacity: stale ? staleOpacity : 1 },
      }}
    >
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        zIndexMode="auto"
        minZoom={zoom.min}
        maxZoom={zoom.max}
        fitView
        fitViewOptions={fitOptions}
        onInit={onInit}
        onMoveStart={onMoveStart}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1}
          color={theme.palette.canvas.dot}
        />
      </ReactFlow>
      {failed && <LayoutNotice overDiagram />}
    </Box>
  );
}
