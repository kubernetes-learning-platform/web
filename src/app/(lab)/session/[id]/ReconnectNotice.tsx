import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Notice } from "@/components/notice/Notice";
import { reconnectingTitle, retryLabel } from "./constants";
import type { ReconnectNoticeProps } from "./types";
import { lastStateText } from "./utils";

export function ReconnectNotice({ since, canRetry, onRetry }: ReconnectNoticeProps) {
  return (
    <Box
      sx={{
        position: "absolute",
        top: 12,
        left: "50%",
        width: "max-content",
        maxWidth: "calc(100% - 24px)",
        transform: "translateX(-50%)",
        zIndex: 10,
      }}
    >
      <Notice
        severity="warning"
        action={
          canRetry && (
            <Button size="small" onClick={onRetry}>
              {retryLabel}
            </Button>
          )
        }
      >
        <Box component="strong" sx={{ fontWeight: 500, color: "text.primary", mr: 1 }}>
          {reconnectingTitle}
        </Box>
        {lastStateText(since)}
      </Notice>
    </Box>
  );
}
