import Box from "@mui/material/Box";
import type { NodeProps } from "@xyflow/react";
import { memo } from "react";
import { cardStyle, missingOutline } from "./constants";
import { NodeHandles } from "./NodeHandles";
import type { MissingFlowNode } from "./types";

export const MissingNode = memo(function MissingNode({ data }: NodeProps<MissingFlowNode>) {
  return (
    <Box sx={[cardStyle, missingOutline]}>
      <NodeHandles />
      <Box
        component="span"
        sx={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", color: "text.hint" }}
      >
        {data.label}
      </Box>
    </Box>
  );
});
