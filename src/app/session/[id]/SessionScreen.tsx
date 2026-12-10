"use client";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { useParams } from "next/navigation";
import { Loading } from "@/components/page/Loading";
import { isActive } from "@/lib/session/utils";
import { stageTexts, unopenedTitle } from "./constants";
import { SessionStage } from "./SessionStage";
import { SessionToolbar } from "./SessionToolbar";
import { useSession } from "./useSession";

export function SessionScreen() {
  const { id } = useParams<{ id: string }>();
  const state = useSession(id);

  return (
    <Stack sx={{ height: "100vh" }}>
      <SessionToolbar session={state.status === "ready" ? state.session : null} />
      <Stack sx={{ flex: "1 1 0", minHeight: 0, px: "10px", pb: "10px" }}>
        <Paper
          component="main"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "1 1 0",
            minHeight: 0,
            overflow: "auto",
            p: 4,
          }}
        >
          {state.status === "loading" && <Loading />}
          {state.status === "failed" && (
            <SessionStage title={unopenedTitle} text={state.error.message} over />
          )}
          {state.status === "ready" && (
            <SessionStage {...stageTexts[state.session.phase]} over={!isActive(state.session)} />
          )}
        </Paper>
      </Stack>
    </Stack>
  );
}
