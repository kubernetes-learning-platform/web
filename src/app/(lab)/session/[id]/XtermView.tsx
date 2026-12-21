"use client";

import "@xterm/xterm/css/xterm.css";
import Box from "@mui/material/Box";
import { useXterm } from "./hooks/useXterm";
import type { TerminalPanelProps } from "./types";

export function XtermView(props: TerminalPanelProps) {
  const boxRef = useXterm(props);

  return (
    <Box sx={{ flex: "1 1 0", minHeight: 0, px: 2, pb: "14px" }}>
      <Box ref={boxRef} sx={{ height: "100%" }} />
    </Box>
  );
}
