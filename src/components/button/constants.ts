import { keyframes } from "@mui/material/styles";
import { motion } from "@/theme/constants";

const spinnerIn = keyframes({
  from: { opacity: 0, transform: "scale(0.4)", filter: "blur(4px)" },
});

export const spinnerEnter = {
  animation: `${spinnerIn} ${motion.duration} ${motion.easing}`,
} as const;

export const labelStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 1,
  transition: ["opacity", "transform", "filter"]
    .map((property) => `${property} ${motion.duration} ${motion.easing}`)
    .join(", "),
} as const;

export const labelAway = {
  opacity: 0,
  transform: "scale(0.85)",
  filter: "blur(4px)",
} as const;

export const spinnerStyle = {
  position: "absolute",
  inset: 0,
  display: "grid",
  placeItems: "center",
  ...spinnerEnter,
} as const;
