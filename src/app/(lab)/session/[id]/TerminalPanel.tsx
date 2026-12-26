import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PanelBoundary } from "@/components/error/PanelBoundary";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { terminalHeight } from "@/state/terminal/constants";
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";
import {
  pausedLabel,
  Terminal,
  terminalCrashedText,
  terminalHost,
  terminalTitle,
} from "./constants";
import { TerminalHandle } from "./TerminalHandle";
import { TerminalTools } from "./TerminalTools";
import type { TerminalPanelProps } from "./types";
import { zoomShortcut } from "./utils";

export function TerminalPanel({ paused, onInput, onResize }: TerminalPanelProps) {
  const height = useTerminalViewStore((store) => store.height);
  const maximized = useTerminalViewStore((store) => store.maximized);
  const zoom = useTerminalViewStore((store) => store.zoom);

  return (
    <Box
      style={{ flex: maximized ? "1 1 0" : `0 1 ${height}px` }}
      sx={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        minHeight: terminalHeight.min,
      }}
    >
      {!maximized && <TerminalHandle />}
      <Paper
        component="section"
        aria-label={terminalTitle}
        onKeyDown={(event) => {
          const change = zoomShortcut(event);
          if (change) {
            event.preventDefault();
            zoom(change);
          }
        }}
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: "1 1 0",
          minHeight: 0,
          overflow: "clip",
          bgcolor: "surface.well",
          "&:focus-within": {
            boxShadow: (theme) => `inset 0 0 0 1px ${theme.palette.line.strong}`,
          },
        }}
      >
        <Stack
          direction="row"
          sx={{ alignItems: "center", gap: 1.25, flex: "none", height: 40, pl: 2, pr: 1 }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {terminalTitle}
          </Typography>
          <Typography
            variant="code"
            noWrap
            sx={{ fontSize: 12, lineHeight: "17px", color: "text.hint", mr: "auto" }}
          >
            {terminalHost}
          </Typography>
          {paused && (
            <Stack
              component="span"
              role="status"
              direction="row"
              sx={{
                alignItems: "center",
                gap: 0.75,
                height: 24,
                px: 1.25,
                borderRadius: "999px",
                bgcolor: "surface.raised",
                color: "text.secondary",
                typography: "body2",
                fontWeight: 500,
              }}
            >
              <Stack component="span" sx={{ color: "warning.main" }}>
                <StatusGlyph shape="triangle" />
              </Stack>
              {pausedLabel}
            </Stack>
          )}
          <TerminalTools />
        </Stack>
        <PanelBoundary text={terminalCrashedText}>
          <Terminal paused={paused} onInput={onInput} onResize={onResize} />
        </PanelBoundary>
      </Paper>
    </Box>
  );
}
