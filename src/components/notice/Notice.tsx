import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import { StatusGlyph } from "@/components/status/StatusGlyph";
import { severityShapes } from "./constants";
import type { NoticeProps } from "./types";

export function Notice({ severity, detail, children, ...props }: NoticeProps) {
  return (
    <Alert
      severity={severity}
      icon={<StatusGlyph shape={severityShapes[severity]} />}
      sx={detail ? { alignItems: "flex-start", "& .MuiAlert-icon": { pt: 1.5 } } : undefined}
      {...props}
    >
      {children}
      {detail && (
        <Typography variant="body2" color="textSecondary">
          {detail}
        </Typography>
      )}
    </Alert>
  );
}
