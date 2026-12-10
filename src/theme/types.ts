import type {} from "@mui/material/themeCssVarsAugmentation";

declare module "@mui/material/styles" {
  interface TypeText {
    hint: string;
  }

  interface Palette {
    surface: { raised: string; hover: string; well: string };
    line: { strong: string; edge: string };
    helper: Palette["primary"];
  }

  interface PaletteOptions {
    surface: { raised: string; hover: string; well: string };
    line: { strong: string; edge: string };
    helper: PaletteOptions["primary"];
  }

  interface TypographyVariants {
    code: React.CSSProperties;
  }

  interface TypographyVariantsOptions {
    code?: React.CSSProperties;
  }
}

declare module "@mui/material/Typography" {
  interface TypographyPropsVariantOverrides {
    code: true;
  }
}
