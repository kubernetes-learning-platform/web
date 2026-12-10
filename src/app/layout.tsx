import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import { AppHeader } from "@/components/AppHeader";
import { theme } from "@/theme";

export const metadata: Metadata = {
  title: "kubernetes-learning",
  description: "A live Kubernetes lab with an optional AI helper.",
};

// AppRouterCacheProvider collects MUI's styles while the server renders, so they arrive with the HTML.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <AppHeader />
            {children}
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
