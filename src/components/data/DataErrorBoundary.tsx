"use client";

import Box from "@mui/material/Box";
import { catchError } from "next/error";
import { DataNotice } from "./DataNotice";
import type { DataFrameProps } from "./types";

export const DataErrorBoundary = catchError(({ inset }: DataFrameProps, info) => (
  <Box sx={inset ? { p: 3 } : undefined}>
    <DataNotice {...info} />
  </Box>
));
