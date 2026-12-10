import Alert from "@mui/material/Alert";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { severityShapes } from "./constants";
import type { NoticeProps } from "./types";

export function Notice({ severity, ...props }: NoticeProps) {
  return (
    <Alert severity={severity} icon={<StatusGlyph shape={severityShapes[severity]} />} {...props} />
  );
}
