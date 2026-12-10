import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { SessionStageProps } from "./types";

export function SessionStage({ title, text, over }: SessionStageProps) {
  return (
    <Stack spacing={1.5} sx={{ alignItems: "flex-start", width: "100%", maxWidth: 440 }}>
      <Typography variant="h2">{title}</Typography>
      <Typography color="textSecondary">{text}</Typography>
      {over && (
        <Button variant="contained" href="/">
          Back to home
        </Button>
      )}
    </Stack>
  );
}
