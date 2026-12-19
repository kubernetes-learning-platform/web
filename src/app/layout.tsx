import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import type { Metadata } from "next";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { appDescription, appName } from "@/lib/constants";
import { inter } from "@/theme/fonts";
import { theme } from "@/theme/theme";

export const metadata: Metadata = {
  title: { default: appName, template: `%s · ${appName}` },
  description: appDescription,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <AppRouterCacheProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline enableColorScheme />
            <QueryProvider>{children}</QueryProvider>
          </ThemeProvider>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
