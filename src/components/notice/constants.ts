import type { GlyphShape } from "@/components/status/types";
import type { NoticeSeverity } from "./types";

export const severityShapes: Record<NoticeSeverity, GlyphShape> = {
  info: "dot",
  success: "check",
  warning: "triangle",
  error: "cross",
};
