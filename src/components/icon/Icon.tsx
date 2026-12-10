import SvgIcon from "@mui/material/SvgIcon";
import { iconPaths } from "./constants";
import type { IconProps } from "./types";

export function Icon({ name }: IconProps) {
  return (
    <SvgIcon
      viewBox="0 0 16 16"
      sx={{
        width: 16,
        height: 16,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.5,
        strokeLinecap: "round",
        strokeLinejoin: "round",
      }}
    >
      <path d={iconPaths[name]} />
    </SvgIcon>
  );
}
