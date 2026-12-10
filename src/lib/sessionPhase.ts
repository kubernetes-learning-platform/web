import { SessionPhase } from "@kubernetes-learning-platform/contracts";

export function isActive(phase: SessionPhase): boolean {
  return (
    phase === SessionPhase.QUEUED ||
    phase === SessionPhase.STARTING ||
    phase === SessionPhase.LIVE ||
    phase === SessionPhase.RECONNECTING
  );
}

export function phaseLabel(phase: SessionPhase): string {
  switch (phase) {
    case SessionPhase.QUEUED:
      return "Queued";
    case SessionPhase.STARTING:
      return "Starting";
    case SessionPhase.LIVE:
      return "Live";
    case SessionPhase.RECONNECTING:
      return "Reconnecting";
    case SessionPhase.ENDED:
      return "Ended";
    case SessionPhase.FAILED:
      return "Failed";
    default:
      return "Unknown";
  }
}

export type PhaseColor = "default" | "info" | "success" | "warning" | "error";

export function phaseColor(phase: SessionPhase): PhaseColor {
  switch (phase) {
    case SessionPhase.STARTING:
      return "info";
    case SessionPhase.LIVE:
      return "success";
    case SessionPhase.RECONNECTING:
      return "warning";
    case SessionPhase.FAILED:
      return "error";
    default:
      return "default";
  }
}
