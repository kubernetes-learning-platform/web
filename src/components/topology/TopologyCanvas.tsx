import "@xyflow/react/dist/base.css";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { Background, BackgroundVariant, ReactFlow } from "@xyflow/react";
import { useDeferredValue } from "react";
import { Loading } from "@/components/page/Loading";
import { useDiagramViewStore } from "@/state/topology/diagramViewStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { ClusterSummary } from "./ClusterSummary";
import { diagramLabel, diagramRole, fitOptions, flowLabels, staleOpacity, zoom } from "./constants";
import { edgeTypes, nodeTypes } from "./flowTypes";
import { useFlowGraph } from "./hooks/useFlowGraph";
import { useFollowGraph } from "./hooks/useFollowGraph";
import { useTopologyLayout } from "./hooks/useTopologyLayout";
import { LayoutNotice } from "./LayoutNotice";
import { SystemPodsSwitch } from "./SystemPodsSwitch";
import type { TopologyCanvasProps } from "./types";
import { hasSystemPods, withoutSystemPods } from "./utils";

export function TopologyCanvas({ stale }: TopologyCanvasProps) {
  const theme = useTheme();
  const cluster = useDeferredValue(useTopologyStore((store) => store.topology));
  const systemPods = useDiagramViewStore((store) => store.systemPods);
  const topology = systemPods ? cluster : withoutSystemPods(cluster);
  const { layout, failed } = useTopologyLayout(topology);
  const graph = useFlowGraph(topology, layout, theme.palette.line.edge);
  const { following, boxRef, onInit, onMoveStart } = useFollowGraph(graph, layout, systemPods);

  if (!graph) {
    return failed ? <LayoutNotice overDiagram={false} /> : <Loading />;
  }

  return (
    <Box
      ref={boxRef}
      role="group"
      aria-label={diagramLabel}
      aria-roledescription={diagramRole}
      aria-busy={stale}
      sx={{
        position: "absolute",
        inset: 0,
        "& .react-flow": { colorScheme: "dark" },
        "& .react-flow__viewport": { opacity: stale ? staleOpacity : 1 },
      }}
    >
      <ClusterSummary topology={topology} />
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        ariaLabelConfig={flowLabels}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable
        edgesFocusable={false}
        elementsSelectable={false}
        zIndexMode="auto"
        attributionPosition="bottom-left"
        minZoom={zoom.min}
        maxZoom={zoom.max}
        fitView={following}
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
      {hasSystemPods(cluster) && <SystemPodsSwitch />}
      {failed && <LayoutNotice overDiagram />}
    </Box>
  );
}
