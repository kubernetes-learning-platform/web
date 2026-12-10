import Box from "@mui/material/Box";
import { glyphStyles } from "./constants";
import type { StatusGlyphProps } from "./types";

export function StatusGlyph({ shape }: StatusGlyphProps) {
  return (
    <Box
      component="span"
      aria-hidden
      sx={[
        { display: "inline-block", flex: "none", width: 10, height: 10, boxSizing: "border-box" },
        glyphStyles[shape],
      ]}
    />
  );
}
