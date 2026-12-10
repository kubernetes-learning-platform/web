import Stack from "@mui/material/Stack";
import type { TopBarProps } from "./types";

export function TopBar({ start, end }: TopBarProps) {
  return (
    <Stack
      component="header"
      direction="row"
      spacing={1.5}
      sx={{ alignItems: "center", flex: "none", height: 52, px: "14px" }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ alignItems: "center", flex: "1 1 0", minWidth: 0 }}
      >
        {start}
      </Stack>
      {end}
    </Stack>
  );
}
