"use client";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { Activity } from "react";
import { canvasMinHeight, panelGap } from "./constants";
import { SessionToolbar } from "./SessionToolbar";
import type { LabFrameProps } from "./types";

export function LabFrame({
  view,
  fill = false,
  terminal,
  maximized = false,
  children,
}: LabFrameProps) {
  return (
    <Stack sx={{ height: "100dvh" }}>
      <SessionToolbar view={view} />
      <Stack
        sx={{
          flex: "1 1 0",
          minHeight: 0,
          gap: `${panelGap}px`,
          px: `${panelGap}px`,
          pb: `${panelGap}px`,
        }}
      >
        <Activity mode={maximized ? "hidden" : "visible"}>
          <Paper
            component="main"
            sx={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flex: "1 1 0",
              minHeight: terminal ? canvasMinHeight : 0,
              overflow: fill ? "hidden" : "auto",
              p: fill ? 0 : 4,
            }}
          >
            {children}
          </Paper>
        </Activity>
        {terminal}
      </Stack>
    </Stack>
  );
}
