import Stack from "@mui/material/Stack";
import { AppHeader } from "@/components/header/AppHeader";
import type { CenteredPageProps } from "./types";

export function CenteredPage({ children }: CenteredPageProps) {
  return (
    <Stack sx={{ minHeight: "100vh" }}>
      <AppHeader />
      <Stack
        component="main"
        sx={{
          alignItems: "center",
          justifyContent: "center",
          flex: "1 1 auto",
          px: 3,
          pt: 3,
          pb: 12,
        }}
      >
        <Stack spacing={2} sx={{ width: "100%", maxWidth: 440 }}>
          {children}
        </Stack>
      </Stack>
    </Stack>
  );
}
