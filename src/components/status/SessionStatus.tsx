import Typography from "@mui/material/Typography";
import { phaseStatuses } from "./constants";
import { StatusGlyph } from "./StatusGlyph";
import type { SessionStatusProps } from "./types";

export function SessionStatus({ phase }: SessionStatusProps) {
  const { label, shape, color } = phaseStatuses[phase];

  return (
    <Typography
      component="span"
      variant="body2"
      role="status"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.75,
        flex: "none",
        fontWeight: 500,
        color,
      }}
    >
      <StatusGlyph shape={shape} />
      {label}
    </Typography>
  );
}
