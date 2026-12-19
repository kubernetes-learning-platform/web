import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { spinnerEnter } from "@/components/button/constants";
import { Icon } from "@/components/icon/Icon";
import type { StartClusterProps } from "./types";

export function StartCluster({ starting, onStart }: StartClusterProps) {
  return (
    <Paper
      component={ButtonBase}
      disabled={starting}
      onClick={onStart}
      sx={{
        display: "flex",
        justifyContent: "space-between",
        gap: 3,
        width: "100%",
        py: 2,
        pl: 2.5,
        pr: 2,
        textAlign: "left",
        transition: "background-color 180ms",
        "&:hover": { bgcolor: "surface.raised" },
      }}
    >
      <Stack component="span">
        <Typography component="span" variant="h4">
          Start a blank cluster
        </Typography>
        <Typography component="span" variant="body2" color="textSecondary">
          Three nodes and a terminal, with no scenario or checks.
        </Typography>
      </Stack>
      <Stack component="span" sx={{ color: "text.hint" }}>
        {starting ? (
          <CircularProgress aria-label="Starting" color="inherit" size={16} sx={spinnerEnter} />
        ) : (
          <Icon name="chevronRight" />
        )}
      </Stack>
    </Paper>
  );
}
