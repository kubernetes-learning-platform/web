"use client";

import { createTheme } from "@mui/material/styles";

// The app's one MUI theme. Light or dark follows the system setting through a CSS media query, so the page has the
// right colors before any script runs. The system font needs no download.
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "media" },
  colorSchemes: { light: true, dark: true },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  },
});
