import { Health, SessionPhase } from "@kubernetes-learning-platform/contracts";
import type { HealthStatus, PhaseStatus } from "./types";

export const glyphStyles = {
  dot: { borderRadius: "50%", bgcolor: "currentColor" },
  ring: { borderRadius: "50%", border: "2px solid currentColor" },
  half: {
    borderRadius: "50%",
    border: "2px solid currentColor",
    background: "linear-gradient(90deg, currentColor 50%, transparent 50%)",
  },
  square: { borderRadius: "2px", bgcolor: "currentColor" },
  minus: { bgcolor: "currentColor", clipPath: "polygon(0 38%, 100% 38%, 100% 62%, 0 62%)" },
  triangle: { bgcolor: "currentColor", clipPath: "polygon(50% 4%, 100% 96%, 0 96%)" },
  cross: {
    bgcolor: "currentColor",
    clipPath:
      "polygon(18% 0, 50% 32%, 82% 0, 100% 18%, 68% 50%, 100% 82%, 82% 100%, 50% 68%, 18% 100%, 0 82%, 32% 50%, 0 18%)",
  },
  check: {
    bgcolor: "currentColor",
    clipPath: "polygon(0 58%, 14% 44%, 38% 68%, 86% 10%, 100% 24%, 38% 96%)",
  },
  pull: {
    bgcolor: "currentColor",
    clipPath:
      "polygon(36% 0, 64% 0, 64% 38%, 90% 38%, 50% 74%, 50% 84%, 100% 84%, 100% 100%, 0 100%, 0 84%, 50% 84%, 50% 74%, 10% 38%, 36% 38%)",
  },
} as const;

export const phaseStatuses: Record<SessionPhase, PhaseStatus> = {
  [SessionPhase.UNSPECIFIED]: { label: "Unknown", shape: "ring", color: "text.secondary" },
  [SessionPhase.QUEUED]: { label: "Queued", shape: "ring", color: "warning.main" },
  [SessionPhase.STARTING]: { label: "Starting", shape: "half", color: "warning.main" },
  [SessionPhase.LIVE]: { label: "Live", shape: "dot", color: "success.main" },
  [SessionPhase.RECONNECTING]: {
    label: "Reconnecting",
    shape: "triangle",
    color: "warning.main",
  },
  [SessionPhase.ENDED]: { label: "Ended", shape: "square", color: "text.secondary" },
  [SessionPhase.FAILED]: { label: "Failed", shape: "cross", color: "error.main" },
};

export const healthStatuses: Record<Health, HealthStatus> = {
  [Health.UNSPECIFIED]: { shape: "ring", color: "text.secondary" },
  [Health.OK]: { shape: "dot", color: "success.main" },
  [Health.PROGRESSING]: { shape: "half", color: "warning.main" },
  [Health.WARNING]: { shape: "triangle", color: "warning.main" },
  [Health.ERROR]: { shape: "cross", color: "error.main" },
  [Health.UNKNOWN]: { shape: "ring", color: "text.secondary" },
  [Health.TERMINATING]: { shape: "minus", color: "text.hint" },
};

export const pullStatus: HealthStatus = { shape: "pull", color: "error.main" };

export const pullReasons: ReadonlySet<string> = new Set(["ImagePullBackOff", "ErrImagePull"]);

export const clockTickMs = 1000;
