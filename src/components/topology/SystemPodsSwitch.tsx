import Button from "@mui/material/Button";
import { Icon } from "@/components/icon/Icon";
import { useDiagramViewStore } from "@/state/topology/diagramViewStore";
import { systemPodsHint, systemPodsLabel } from "./constants";

export function SystemPodsSwitch() {
  const shown = useDiagramViewStore((store) => store.systemPods);
  const toggle = useDiagramViewStore((store) => store.toggleSystemPods);

  return (
    <Button
      size="small"
      aria-pressed={shown}
      title={systemPodsHint}
      onClick={toggle}
      sx={{
        position: "absolute",
        right: 12,
        bottom: 12,
        zIndex: 10,
        gap: 0.75,
        bgcolor: "surface.raised",
        color: shown ? "text.primary" : undefined,
        "&:hover": { bgcolor: "surface.hover" },
      }}
    >
      <Icon name={shown ? "eye" : "eyeOff"} />
      {systemPodsLabel}
    </Button>
  );
}
