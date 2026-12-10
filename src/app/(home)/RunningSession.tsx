import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { ElapsedTime } from "@/components/status/ElapsedTime";
import { SessionStatus } from "@/components/status/SessionStatus";
import { sessionTitle } from "@/lib/session/utils";
import { EndSessionDialog } from "./EndSessionDialog";
import type { RunningSessionProps } from "./types";

export function RunningSession({ session, ending, onEnd }: RunningSessionProps) {
  const [confirming, setConfirming] = useState(false);

  async function confirm() {
    await onEnd();
    setConfirming(false);
  }

  return (
    <Paper component="section" aria-label="Running session">
      <Stack
        direction="row"
        sx={{ flexWrap: "wrap", alignItems: "center", columnGap: 3, rowGap: 1, p: 2.5 }}
      >
        <Stack spacing={0.5} sx={{ flex: "1 1 300px", minWidth: 0 }}>
          <Typography variant="h4" component="h2">
            {sessionTitle(session)}
          </Typography>
          <Stack
            direction="row"
            sx={{ flexWrap: "wrap", alignItems: "center", columnGap: 1.25, rowGap: 0.75 }}
          >
            <SessionStatus phase={session.phase} />
            {session.startedAt && (
              <Typography component="span" variant="body2" color="textSecondary">
                Running for <ElapsedTime since={session.startedAt} />
              </Typography>
            )}
            {session.checksTotal > 0 && (
              <Typography component="span" variant="body2" color="textSecondary">
                {session.checksPassed} of {session.checksTotal} checks passed
              </Typography>
            )}
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1}>
          <Button disabled={ending} onClick={() => setConfirming(true)}>
            End session
          </Button>
          <Button variant="contained" href={`/session/${session.id}`} disabled={ending}>
            Resume
          </Button>
        </Stack>
      </Stack>
      <EndSessionDialog
        open={confirming}
        ending={ending}
        onCancel={() => setConfirming(false)}
        onEnd={() => void confirm()}
      />
    </Paper>
  );
}
