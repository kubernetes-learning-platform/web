import Box from "@mui/material/Box";
import type { NodeProps } from "@xyflow/react";
import { memo } from "react";
import { cardStyle, nameStyle } from "./constants";
import { NodeHandles } from "./NodeHandles";
import type { BoxFlowNode } from "./types";
import { outlineOf } from "./utils";

export const BoxNode = memo(function BoxNode({ data }: NodeProps<BoxFlowNode>) {
  const { entity, subtitle } = data;

  return (
    <Box sx={[cardStyle, outlineOf(entity)]}>
      <NodeHandles />
      <Box component="span" sx={{ minWidth: 0 }}>
        <Box component="span" sx={{ display: "block" }}>
          {subtitle}
        </Box>
        <Box component="b" sx={nameStyle}>
          {entity.name}
        </Box>
      </Box>
    </Box>
  );
});
