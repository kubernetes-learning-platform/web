import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { SessionToolbar } from "./SessionToolbar";
import type { LabFrameProps } from "./types";

export function LabFrame({ view, fill = false, terminal, children }: LabFrameProps) {
  return (
    <Stack sx={{ height: "100dvh" }}>
      <SessionToolbar view={view} />
      <Stack sx={{ flex: "1 1 0", minHeight: 0, gap: "10px", px: "10px", pb: "10px" }}>
        <Paper
          component="main"
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "1 1 0",
            minHeight: 0,
            overflow: fill ? "hidden" : "auto",
            p: fill ? 0 : 4,
          }}
        >
          {children}
        </Paper>
        {terminal}
      </Stack>
    </Stack>
  );
}
