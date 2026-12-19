import Box from "@mui/material/Box";
import type { NodeProps } from "@xyflow/react";
import { memo } from "react";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { cardStyle, nameStyle } from "./constants";
import { NodeHandles } from "./NodeHandles";
import type { PodFlowNode } from "./types";
import { entityLook, isFailing, isTerminating, outlineOf, statusWords } from "./utils";

export const PodNode = memo(function PodNode({ data }: NodeProps<PodFlowNode>) {
  const { entity } = data;
  const look = entityLook(entity);
  const terminating = isTerminating(entity);
  const failing = isFailing(entity);

  return (
    <Box sx={[cardStyle, outlineOf(entity)]}>
      <NodeHandles />
      <Box component="span" sx={{ display: "inline-flex", flex: "none", color: look.color }}>
        <StatusGlyph shape={look.shape} />
      </Box>
      <Box component="span" sx={{ minWidth: 0 }}>
        <Box
          component="b"
          sx={[nameStyle, terminating && { color: "text.hint", textDecoration: "line-through" }]}
        >
          {entity.name}
        </Box>
        <Box component="span" sx={{ display: "block", color: failing ? "error.main" : undefined }}>
          {statusWords(entity)}
        </Box>
      </Box>
    </Box>
  );
});
