import Box from "@mui/material/Box";
import { hiddenText } from "./constants";
import type { ClusterSummaryProps } from "./types";
import { clusterSummary } from "./utils";

export function ClusterSummary({ topology }: ClusterSummaryProps) {
  return (
    <Box role="status" sx={hiddenText}>
      {clusterSummary(topology)}
    </Box>
  );
}
