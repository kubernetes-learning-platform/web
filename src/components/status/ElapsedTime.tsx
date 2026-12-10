"use client";

import { timestampMs } from "@bufbuild/protobuf/wkt";
import Box from "@mui/material/Box";
import type { ElapsedTimeProps } from "./types";
import { useNow } from "./useNow";
import { formatElapsed } from "./utils";

export function ElapsedTime({ since }: ElapsedTimeProps) {
  const now = useNow();

  return (
    <Box component="span" sx={{ fontVariantNumeric: "tabular-nums" }}>
      {formatElapsed(now - timestampMs(since))}
    </Box>
  );
}
