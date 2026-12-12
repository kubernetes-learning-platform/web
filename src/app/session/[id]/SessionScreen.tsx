"use client";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import { useParams } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { Loading } from "@/components/page/Loading";
import { TopologyCanvas } from "@/components/topology/TopologyCanvas";
import { isActive } from "@/lib/session/utils";
import { useSessionStore } from "@/state/session/sessionStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { useLabSocket } from "./hooks/useLabSocket";
import { useSession } from "./hooks/useSession";
import { ReconnectNotice } from "./ReconnectNotice";
import { SessionStage } from "./SessionStage";
import { SessionToolbar } from "./SessionToolbar";
import { labView, panelContent } from "./utils";

export function SessionScreen() {
  const { id } = useParams<{ id: string }>();
  const state = useSession(id);
  const session = state.status === "ready" ? state.session : null;
  const { retryNow } = useLabSocket(id, session !== null && isActive(session));
  const live = useSessionStore(
    useShallow(({ status, connection, attempt, lostAt, closeCode }) => ({
      status,
      connection,
      attempt,
      lostAt,
      closeCode,
    })),
  );
  const hasCluster = useTopologyStore((store) => store.topology.revision !== null);
  const view = session && labView(session, live);
  const content = panelContent(state, view, live, hasCluster);

  return (
    <Stack sx={{ height: "100vh" }}>
      <SessionToolbar view={view} />
      <Stack sx={{ flex: "1 1 0", minHeight: 0, px: "10px", pb: "10px" }}>
        <Paper
          component="main"
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flex: "1 1 0",
            minHeight: 0,
            overflow: content.kind === "cluster" ? "hidden" : "auto",
            p: content.kind === "cluster" ? 0 : 4,
          }}
        >
          {content.kind === "loading" && <Loading />}
          {content.kind === "stage" && <SessionStage {...content.text} over={content.over} />}
          {content.kind === "cluster" && (
            <>
              {content.reconnect && <ReconnectNotice {...content.reconnect} onRetry={retryNow} />}
              <TopologyCanvas stale={content.reconnect !== null} />
            </>
          )}
        </Paper>
      </Stack>
    </Stack>
  );
}
