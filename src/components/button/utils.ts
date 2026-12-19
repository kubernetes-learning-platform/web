import type { WaitingButtonProps } from "./types";

export function waitingColors(
  variant: WaitingButtonProps["variant"] = "text",
  color: WaitingButtonProps["color"] = "primary",
) {
  if (variant === "contained") {
    return { bgcolor: `${color}.main`, color: `${color}.contrastText` };
  }

  return { color: color === "primary" ? "text.secondary" : `${color}.main` };
}
