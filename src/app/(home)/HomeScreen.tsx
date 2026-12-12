"use client";

import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { Notice } from "@/components/notice/Notice";
import { Loading } from "@/components/page/Loading";
import { useActiveSession } from "./hooks/useActiveSession";
import { RunningSession } from "./RunningSession";
import { StartCluster } from "./StartCluster";

export function HomeScreen() {
  const { state, pending, notice, dismissNotice, reload, start, end } = useActiveSession();
  const active = state.status === "ready" ? state.active : null;

  return (
    <>
      <Stack spacing={0.75} sx={{ pt: 2, pb: 0.5 }}>
        <Typography variant="h2" component="h1">
          Your cluster
        </Typography>
        <Typography color="textSecondary">
          Three real nodes and a terminal. It is yours for one session, then it is deleted.
        </Typography>
      </Stack>
      {notice && (
        <Notice severity={notice.severity} onClose={dismissNotice}>
          {notice.text}
        </Notice>
      )}
      {state.status === "loading" && <Loading />}
      {state.status === "failed" && (
        <Notice
          severity="error"
          action={
            <Button size="small" onClick={() => void reload()}>
              Try again
            </Button>
          }
        >
          {state.error.message}
        </Notice>
      )}
      {active && (
        <RunningSession session={active} ending={pending === "end"} onEnd={() => end(active)} />
      )}
      {state.status === "ready" && !active && (
        <StartCluster starting={pending === "start"} onStart={() => void start()} />
      )}
    </>
  );
}
