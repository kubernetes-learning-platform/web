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
  MuiOutlinedInput: {
    styleOverrides: {
      root: {
        height: 48,
        borderRadius: radii.large,
        backgroundColor: colors.well,
        fontSize: rem(17),
        "& .MuiOutlinedInput-notchedOutline": {
          borderColor: colors.lineStrong,
          transition: `border-color ${motion.duration} ${motion.easing}`,
        },
        "&:hover:not(.Mui-focused, .Mui-error, .Mui-disabled) .MuiOutlinedInput-notchedOutline": {
          borderColor: colors.textHint,
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 1 },
        variants: [
          {
            props: { size: "small" },
            style: { height: 36, borderRadius: radii.control, fontSize: rem(14) },
          },
        ],
      },
      input: { padding: "0 14px", height: "100%", "&:focus-visible": { outline: "none" } },
    },
  },
  MuiFormHelperText: {
    styleOverrides: {
      root: {
        margin: 0,
        fontSize: rem(13),
        lineHeight: 18 / 13,
        "&:not(.Mui-error)": { color: colors.textHint },
      },
    },
  },
  MuiAlert: {
    styleOverrides: {
      root: {
        alignItems: "center",
        padding: "6px 14px",
        borderRadius: radii.card,
        variants: [
          {
            props: { variant: "standard" },
            style: { backgroundColor: colors.raised, color: colors.text },
          },
        ],
      },
      icon: { marginRight: 10, padding: 0, opacity: 1 },
      message: { padding: "6px 0" },
      action: { alignItems: "center", marginRight: -6, padding: "0 0 0 16px" },
    },
  },
  MuiSnackbarContent: {
    styleOverrides: {
      root: {
        borderRadius: radii.card,
        backgroundColor: colors.raised,
        color: colors.text,
      },
    },
  },
  MuiBackdrop: {
    styleOverrides: {
      root: { "&:not(.MuiBackdrop-invisible)": { backgroundColor: colors.backdrop } },
    },
  },
  MuiDialog: {
    defaultProps: { maxWidth: "xs", fullWidth: true },
    styleOverrides: { paper: { backgroundColor: colors.raised } },
  },
  MuiDialogTitle: {
    styleOverrides: {
      root: { padding: "20px 20px 8px", fontSize: rem(17), lineHeight: 24 / 17 },
    },
  },
  MuiDialogContent: {
    styleOverrides: { root: { padding: "0 20px 12px" } },
  },
  MuiDialogActions: {
    styleOverrides: { root: { padding: "12px 20px 20px" } },
  },
};
