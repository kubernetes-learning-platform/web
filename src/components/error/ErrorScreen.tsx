"use client";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { homeLabel, pageFailedTitle, tryAgainLabel } from "./constants";
import { useRetry } from "./hooks/useRetry";
import type { ErrorScreenProps } from "./types";
import { errorText } from "./utils";

export function ErrorScreen({ title = pageFailedTitle, text, error, retry }: ErrorScreenProps) {
  const onRetry = useRetry(retry);

  return (
    <Stack role="alert" spacing={1.5} sx={{ width: "100%", maxWidth: 440 }}>
      <Typography variant="h2" component="h1">
        {title}
      </Typography>
      <Typography color="textSecondary">{text ?? errorText(error)}</Typography>
      <Stack direction="row" spacing={1}>
        <Button variant="contained" onClick={onRetry}>
          {tryAgainLabel}
        </Button>
        <Button href="/">{homeLabel}</Button>
      </Stack>
    </Stack>
  );
}
