export const colors = {
  window: "#0A0A0B",
  surface: "#151517",
  raised: "#1F1F22",
  hover: "#2A2A2E",
  well: "#0D0D0E",
  line: "rgba(255, 255, 255, 0.08)",
  lineStrong: "rgba(255, 255, 255, 0.18)",
  backdrop: "rgba(0, 0, 0, 0.6)",
  selection: "rgba(255, 255, 255, 0.22)",
  text: "#F2F2F4",
  textSecondary: "#A6A6AD",
  textHint: "#8C8C94",
  edge: "#6E6E76",
  action: "#F2F2F4",
  actionHover: "#FFFFFF",
  onAction: "#0A0A0B",
  helper: "#5AA7FF",
  helperHover: "#7DBAFF",
  onHelper: "#04101F",
  ok: "#3DD68C",
  warning: "#F5B83D",
  error: "#FF6B63",
  errorSoft: "rgba(255, 107, 99, 0.12)",
  canvasDot: "rgba(255, 255, 255, 0.07)",
  lane: "rgba(255, 255, 255, 0.025)",
  laneDown: "rgba(255, 107, 99, 0.06)",
} as const;

export const googleColors = {
  blue: "#4285F4",
  red: "#EA4335",
  yellow: "#FBBC05",
  green: "#34A853",
} as const;

export const radii = {
  panel: 14,
  large: 12,
  card: 10,
  control: 8,
  small: 7,
} as const;

export const fonts = {
  sans: '-apple-system, BlinkMacSystemFont, "SF Pro Text", var(--font-inter), "Segoe UI", Roboto, sans-serif',
  mono: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace',
} as const;

export const motion = {
  duration: "180ms",
  easing: "cubic-bezier(0.23, 1, 0.32, 1)",
  pressedScale: "scale(0.97)",
} as const;

export const focusRing = {
  outline: `2px solid ${colors.text}`,
  outlineOffset: 2,
} as const;
