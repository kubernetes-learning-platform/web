"use client";

import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Notice } from "@/components/notice/Notice";
import { useActiveSession } from "./hooks/useActiveSession";
import { RunningSession } from "./RunningSession";
import { StartCluster } from "./StartCluster";

export function HomeScreen() {
  const { active, starting, ending, notice, dismissNotice, start, end } = useActiveSession();

  return (
    <>
      <Stack spacing={0.75} sx={{ pt: 2, pb: 0.5 }}>
        <Typography variant="h2" component="h1">
          Your cluster
        </Typography>
        <Typography color="textSecondary">
          Three nodes and a terminal. The cluster is yours for one session and is deleted when it
          ends.
        </Typography>
      </Stack>
      {notice && (
        <Notice severity={notice.severity} onClose={dismissNotice}>
          {notice.text}
        </Notice>
      )}
      {active ? (
        <RunningSession session={active} ending={ending} onEnd={(onDone) => end(active, onDone)} />
      ) : (
        <StartCluster starting={starting} onStart={start} />
      )}
    </>
  );
}
