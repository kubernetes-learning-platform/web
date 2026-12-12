import Box from "@mui/material/Box";
import { Notice } from "@/components/notice/Notice";
import { layoutFailedText, layoutStaleText } from "./constants";
import type { LayoutNoticeProps } from "./types";

export function LayoutNotice({ overDiagram }: LayoutNoticeProps) {
  return (
    <Box
      sx={
        overDiagram
          ? {
              position: "absolute",
              bottom: 12,
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 10,
            }
          : { m: "auto", px: 3 }
      }
    >
      <Notice severity="error">{overDiagram ? layoutStaleText : layoutFailedText}</Notice>
    </Box>
  );
}
