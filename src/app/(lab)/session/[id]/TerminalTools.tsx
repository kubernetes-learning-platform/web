import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { Icon } from "@/components/icon/Icon";
import { terminalFontSize } from "@/state/terminal/constants";
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";
import { largerLabel, maximizeLabel, restoreLabel, smallerLabel, textSizeLabel } from "./constants";
import { resetFontLabel } from "./utils";

export function TerminalTools() {
  const fontSize = useTerminalViewStore((store) => store.fontSize);
  const maximized = useTerminalViewStore((store) => store.maximized);
  const zoom = useTerminalViewStore((store) => store.zoom);
  const toggleMaximized = useTerminalViewStore((store) => store.toggleMaximized);
  const sizeLabel = maximized ? restoreLabel : maximizeLabel;

  return (
    <Stack
      direction="row"
      sx={{
        flex: "none",
        alignItems: "center",
        gap: 0.25,
        "& .MuiButton-root": { minWidth: 28, px: 0.75 },
        "& [aria-disabled=true]": { opacity: 0.4, cursor: "default" },
      }}
    >
      <Stack role="group" aria-label={textSizeLabel} direction="row" sx={{ gap: 0.25 }}>
        <Button
          size="small"
          aria-label={smallerLabel}
          title={smallerLabel}
          aria-disabled={fontSize === terminalFontSize.min}
          onClick={() => zoom("smaller")}
        >
          <Icon name="minus" />
        </Button>
        <Button
          size="small"
          aria-label={resetFontLabel(fontSize)}
          title={resetFontLabel(fontSize)}
          onClick={() => zoom("initial")}
          sx={{ width: 48, fontVariantNumeric: "tabular-nums" }}
        >
          {fontSize} px
        </Button>
        <Button
          size="small"
          aria-label={largerLabel}
          title={largerLabel}
          aria-disabled={fontSize === terminalFontSize.max}
          onClick={() => zoom("larger")}
        >
          <Icon name="plus" />
        </Button>
      </Stack>
      <Button size="small" aria-label={sizeLabel} title={sizeLabel} onClick={toggleMaximized}>
        <Icon name={maximized ? "restore" : "maximize"} />
      </Button>
    </Stack>
  );
}
