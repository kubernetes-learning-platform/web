import Stack from "@mui/material/Stack";
import type { PageProps } from "./types";

export function WidePage({ children }: PageProps) {
  return (
    <Stack
      component="main"
      spacing={3}
      sx={{ width: "100%", maxWidth: 880, mx: "auto", px: 3, pt: 4, pb: 8 }}
    >
      {children}
    </Stack>
  );
}
