"use client";

import { createTheme } from "@mui/material/styles";
import { components } from "./components";
import { colors, fonts, radii } from "./constants";
import { text } from "./utils";

export const theme = createTheme({
  cssVariables: true,
  shape: { borderRadius: radii.control },
  palette: {
    mode: "dark",
    background: { default: colors.window, paper: colors.surface },
    text: {
      primary: colors.text,
      secondary: colors.textSecondary,
      hint: colors.textHint,
      disabled: colors.textHint,
    },
    divider: colors.line,
    action: {
      hover: colors.raised,
      selected: colors.hover,
      disabled: colors.textHint,
      disabledBackground: colors.raised,
    },
    primary: {
      main: colors.action,
      light: colors.actionHover,
      dark: colors.actionHover,
      contrastText: colors.onAction,
    },
    secondary: {
      main: colors.raised,
      light: colors.hover,
      dark: colors.hover,
      contrastText: colors.text,
    },
    info: { main: colors.textSecondary, contrastText: colors.onAction },
    success: { main: colors.ok, contrastText: colors.onAction },
    warning: { main: colors.warning, contrastText: colors.onAction },
    error: { main: colors.error, contrastText: colors.onAction },
    helper: {
      main: colors.helper,
      light: colors.helperHover,
      dark: colors.helperHover,
      contrastText: colors.onHelper,
    },
    surface: { raised: colors.raised, hover: colors.hover, well: colors.well },
    line: { strong: colors.lineStrong, edge: colors.edge },
    canvas: { dot: colors.canvasDot, lane: colors.lane, laneDown: colors.laneDown },
  },
  typography: {
    fontFamily: fonts.sans,
    h1: { ...text(40, 44, 600), letterSpacing: "-0.02em", textWrap: "balance" },
    h2: { ...text(28, 34, 600), letterSpacing: "-0.015em", textWrap: "balance" },
    h3: { ...text(22, 28, 600), letterSpacing: "-0.01em" },
    h4: { ...text(17, 24, 600), letterSpacing: 0 },
    subtitle1: { ...text(17, 26), letterSpacing: 0 },
    body1: { ...text(15, 22), letterSpacing: 0 },
    body2: { ...text(13, 18), letterSpacing: 0 },
    caption: { ...text(12, 17), letterSpacing: 0 },
    button: { ...text(14, 14, 500), letterSpacing: 0, textTransform: "none" },
    code: { ...text(14, 22), fontFamily: fonts.mono },
  },
  components,
});
