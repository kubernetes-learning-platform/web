import type { LinkProps } from "@mui/material/Link";
import type { ThemeOptions } from "@mui/material/styles";
import NextLink from "next/link";
import { colors, focusRing, motion, radii } from "./constants";
import { rem } from "./utils";

export const components: ThemeOptions["components"] = {
  MuiCssBaseline: {
    styleOverrides: {
      body: { textRendering: "optimizeLegibility" },
      "::selection": { backgroundColor: colors.selection },
      ":focus-visible": focusRing,
      "@media (prefers-reduced-motion: reduce)": {
        "*, *::before, *::after": {
          animation: "none !important",
          transition: "none !important",
        },
      },
    },
  },
  MuiPaper: {
    defaultProps: { elevation: 0 },
    styleOverrides: {
      root: { borderRadius: radii.panel, backgroundImage: "none" },
    },
  },
  MuiLink: {
    defaultProps: { component: NextLink, underline: "none" } as LinkProps,
  },
  MuiButtonBase: {
    defaultProps: { disableRipple: true, LinkComponent: NextLink },
    styleOverrides: {
      root: { "&.Mui-focusVisible": focusRing },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: {
        minWidth: 0,
        height: 36,
        padding: "0 14px",
        borderRadius: radii.control,
        whiteSpace: "nowrap",
        transition: `background-color ${motion.duration} ${motion.easing}, color ${motion.duration} ${motion.easing}, transform 120ms ${motion.easing}`,
        "&:active": { transform: motion.pressedScale },
        variants: [
          {
            props: { size: "large" },
            style: {
              height: 48,
              padding: "0 20px",
              borderRadius: radii.large,
              fontSize: rem(16),
            },
          },
          {
            props: { size: "small" },
            style: {
              height: 28,
              padding: "0 10px",
              borderRadius: radii.small,
              fontSize: rem(13),
            },
          },
          {
            props: { variant: "contained", color: "primary" },
            style: { fontWeight: 600 },
          },
          {
            props: { variant: "text", color: "primary" },
            style: {
              color: colors.textSecondary,
              "&:hover": { backgroundColor: colors.raised, color: colors.text },
            },
          },
          {
            props: { variant: "text", color: "error" },
            style: { "&:hover": { backgroundColor: colors.errorSoft } },
          },
        ],
      },
    },
  },
};
