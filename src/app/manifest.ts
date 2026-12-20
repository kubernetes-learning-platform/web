import type { MetadataRoute } from "next";
import { appDescription, appName } from "@/lib/constants";
import { colors } from "@/theme/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: appName,
    short_name: appName,
    description: appDescription,
    start_url: "/",
    display: "browser",
    background_color: colors.window,
    theme_color: colors.window,
    icons: [
      { src: "/kubelab-app-icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/kubelab-app-icon-512.png", type: "image/png", sizes: "512x512" },
    ],
  };
}
