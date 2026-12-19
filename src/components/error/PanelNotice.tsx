import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Notice } from "@/components/notice/Notice";
import { tryAgainLabel } from "./constants";
import type { PanelNoticeProps } from "./types";

export function PanelNotice({ text, retry }: PanelNoticeProps) {
  return (
    <Box sx={{ m: "auto", px: 3 }}>
      <Notice
        severity="error"
        action={
          <Button size="small" onClick={retry}>
            {tryAgainLabel}
          </Button>
        }
      >
        {text}
      </Notice>
    </Box>
  );
}
