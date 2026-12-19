import { EdgeState, EdgeType } from "@kubernetes-learning-platform/contracts";
import Box from "@mui/material/Box";
import { useTheme } from "@mui/material/styles";
import { BaseEdge, EdgeLabelRenderer, type EdgeProps, getSmoothStepPath } from "@xyflow/react";
import { memo } from "react";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { dash, edgeRadius, edgeWidth, endpointLooks, endpointMark } from "./constants";
import type { TopologyFlowEdge } from "./types";
import { endMark, markerPoint, roundedPath } from "./utils";

export const TopologyEdge = memo(function TopologyEdge({
  id,
  data,
  markerEnd,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
}: EdgeProps<TopologyFlowEdge>) {
  const theme = useTheme();
  const points = data?.points;
  const [smoothPath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: edgeRadius,
  });
  const path = points ? roundedPath(points, edgeRadius) : smoothPath;
  const marked = data?.edgeType === EdgeType.SELECTS || data?.state === EdgeState.BROKEN;
  const mark = data && marked ? endpointLooks[data.state] : null;
  const at =
    data?.mark ??
    (points ? endMark(points) : null) ??
    markerPoint(targetX, targetY, targetPosition);

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={{
          stroke: theme.palette.line.edge,
          strokeWidth: edgeWidth,
          strokeDasharray: data?.traffic ? undefined : dash,
        }}
      />
      {mark && (
        <EdgeLabelRenderer>
          <Box
            className="nodrag nopan"
            sx={[
              endpointMark,
              {
                transform: `translate(-50%, -50%) translate(${at.x}px, ${at.y}px)`,
                color: mark.color,
              },
            ]}
          >
            <StatusGlyph shape={mark.shape} />
          </Box>
        </EdgeLabelRenderer>
      )}
    </>
  );
});
