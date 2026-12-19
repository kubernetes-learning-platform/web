import Stack from "@mui/material/Stack";
import { AppHeader } from "@/components/header/AppHeader";
import type { PageProps } from "./types";

export function SiteFrame({ children }: PageProps) {
  return (
    <Stack sx={{ minHeight: "100dvh" }}>
      <AppHeader />
      {children}
    </Stack>
  );
}
