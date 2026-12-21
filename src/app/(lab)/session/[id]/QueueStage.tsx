import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { WaitingButton } from "@/components/button/WaitingButton";
import { Notice } from "@/components/notice/Notice";
import { leaveQueueLabel, queueText } from "./constants";
import { useLeaveQueue } from "./hooks/useLeaveQueue";
import type { QueueStageProps } from "./types";
import { queueHeading } from "./utils";

export function QueueStage({ session, place }: QueueStageProps) {
  const { leaving, failure, leave } = useLeaveQueue(session);

  return (
    <Stack spacing={1.5} sx={{ alignItems: "flex-start", width: "100%", maxWidth: 440 }}>
      <Typography variant="h2">{queueHeading(place)}</Typography>
      <Typography color="textSecondary">{queueText}</Typography>
      {failure && <Notice severity="error">{failure}</Notice>}
      <Stack direction="row" sx={{ pt: 1.5 }}>
        <WaitingButton variant="contained" color="secondary" waiting={leaving} onClick={leave}>
          {leaveQueueLabel}
        </WaitingButton>
      </Stack>
    </Stack>
  );
}
