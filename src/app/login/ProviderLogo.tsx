import SvgIcon from "@mui/material/SvgIcon";
import { logos } from "./constants";
import type { ProviderLogoProps } from "./types";

export function ProviderLogo({ provider }: ProviderLogoProps) {
  const { viewBox, paths } = logos[provider];
  return (
    <SvgIcon viewBox={viewBox} sx={{ width: 18, height: 18 }}>
      {paths.map((path) => (
        <path key={path.fill} d={path.d} fill={path.fill} />
      ))}
    </SvgIcon>
  );
}
