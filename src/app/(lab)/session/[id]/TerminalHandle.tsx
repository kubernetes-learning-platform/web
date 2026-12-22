import Box from "@mui/material/Box";
import { terminalHeight } from "@/state/terminal/constants";
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";
import { focusRing, motion } from "@/theme/constants";
import { panelGap, resizeLabel } from "./constants";
import { useTerminalResize } from "./hooks/useTerminalResize";

export function TerminalHandle() {
  const height = useTerminalViewStore((store) => store.height);
  const resizing = useTerminalResize();

  return (
    <Box
      role="separator"
      aria-label={resizeLabel}
      aria-orientation="horizontal"
      aria-valuenow={height}
      aria-valuemin={terminalHeight.min}
      aria-valuemax={terminalHeight.max}
      tabIndex={0}
      title={resizeLabel}
      {...resizing}
      sx={{
        position: "absolute",
        top: -panelGap,
        left: 0,
        right: 0,
        height: panelGap,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "row-resize",
        touchAction: "none",
        userSelect: "none",
        "&::after": {
          content: '""',
          width: 40,
          height: 4,
          borderRadius: "999px",
          bgcolor: "line.strong",
          transition: `background-color ${motion.duration} ${motion.easing}`,
        },
        "&:hover::after": { bgcolor: "text.hint" },
        "&:active::after, &:focus-visible::after": { bgcolor: "text.primary" },
        "&:focus-visible": { outline: "none" },
        "&:focus-visible::after": focusRing,
      }}
    />
  );
}
