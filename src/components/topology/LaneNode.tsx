import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { NodeProps } from "@xyflow/react";
import { memo } from "react";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { radii } from "@/theme/constants";
import { NodeHandles } from "./NodeHandles";
import type { LaneFlowNode } from "./types";
import { entityLook, isFailing, nodeAddress, nodeRole, podCount, statusWords } from "./utils";

export const LaneNode = memo(function LaneNode({ data }: NodeProps<LaneFlowNode>) {
  const { entity, pods } = data;
  const look = entityLook(entity);
  const down = isFailing(entity);

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: `${radii.panel}px`,
        border: down ? "1.5px solid" : "1px solid",
        borderColor: down ? "error.main" : "divider",
        bgcolor: down ? "canvas.laneDown" : "canvas.lane",
      }}
    >
      <NodeHandles />
      <Stack
        direction="row"
        spacing={1}
        sx={{ position: "absolute", top: 12, left: 14, right: 14, alignItems: "baseline" }}
      >
        <Typography
          noWrap
          sx={{ flex: "1 1 auto", minWidth: 0, color: "text.secondary" }}
          variant="body2"
        >
          <Box
            component="b"
            sx={{ mr: 0.75, fontSize: 15, fontWeight: 600, color: "text.primary" }}
          >
            {entity.name}
          </Box>
          {nodeRole(entity)}
        </Typography>
        <Stack
          direction="row"
          spacing={0.75}
          sx={{
            flex: "none",
            alignItems: "center",
            color: look.color,
            typography: "body2",
            fontWeight: 500,
          }}
        >
          <StatusGlyph shape={look.shape} />
          <span>{statusWords(entity)}</span>
        </Stack>
      </Stack>
      <Stack
        direction="row"
        sx={{
          position: "absolute",
          left: 14,
          right: 14,
          bottom: 12,
          justifyContent: "space-between",
          typography: "code",
          fontSize: 12,
          lineHeight: "16px",
          color: "text.hint",
        }}
      >
        <span>{nodeAddress(entity)}</span>
        <span>{podCount(pods)}</span>
      </Stack>
    </Box>
  );
});
