"use client";

import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import Stack from "@mui/material/Stack";
import { ThemeProvider } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import type { ErrorInfo } from "next/error";
import { pageFailedText, pageFailedTitle, tryAgainLabel } from "@/components/error/constants";
import { CenteredPage } from "@/components/page/CenteredPage";
import { theme } from "@/theme/theme";

export default function GlobalError({ retry }: ErrorInfo) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider theme={theme}>
          <CssBaseline enableColorScheme />
          <Stack sx={{ minHeight: "100dvh" }}>
            <CenteredPage>
              <Typography variant="h2" component="h1">
                {pageFailedTitle}
              </Typography>
              <Typography color="textSecondary">{pageFailedText}</Typography>
              <Button variant="contained" onClick={retry} sx={{ alignSelf: "flex-start" }}>
                {tryAgainLabel}
              </Button>
            </CenteredPage>
          </Stack>
        </ThemeProvider>
      </body>
    </html>
  );
}
