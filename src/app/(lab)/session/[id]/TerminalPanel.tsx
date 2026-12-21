import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PanelBoundary } from "@/components/error/PanelBoundary";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import {
  pausedLabel,
  Terminal,
  terminalCrashedText,
  terminalHost,
  terminalTitle,
} from "./constants";
import type { TerminalPanelProps } from "./types";

export function TerminalPanel({ paused, onInput, onResize }: TerminalPanelProps) {
  return (
    <Paper
      component="section"
      aria-label={terminalTitle}
      sx={{
        display: "flex",
        flexDirection: "column",
        flex: "0 0 264px",
        minHeight: 0,
        overflow: "hidden",
        bgcolor: "surface.well",
        "&:focus-within": { boxShadow: (theme) => `inset 0 0 0 1px ${theme.palette.line.strong}` },
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: "center", gap: 1.25, flex: "none", height: 40, pl: 2, pr: 1.5 }}
      >
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {terminalTitle}
        </Typography>
        <Typography variant="code" sx={{ fontSize: 12, lineHeight: "17px", color: "text.hint" }}>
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
              ml: "auto",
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
      </Stack>
      <PanelBoundary text={terminalCrashedText}>
        <Terminal paused={paused} onInput={onInput} onResize={onResize} />
      </PanelBoundary>
    </Paper>
  );
}
