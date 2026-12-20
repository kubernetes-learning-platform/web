"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { use } from "react";
import { useShallow } from "zustand/react/shallow";
import { PanelBoundary } from "@/components/error/PanelBoundary";
import { Loading } from "@/components/page/Loading";
import { diagramCrashedText } from "@/components/topology/constants";
import { TopologyCanvas } from "@/components/topology/TopologyCanvas";
import { isActive } from "@/lib/session/utils";
import { sessionQuery } from "@/state/session/queries";
import { useSessionStore } from "@/state/session/sessionStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { useLabSocket } from "./hooks/useLabSocket";
import { LabFrame } from "./LabFrame";
import { ReconnectNotice } from "./ReconnectNotice";
import { SessionStage } from "./SessionStage";
import type { SessionScreenProps } from "./types";
import { labView, panelContent } from "./utils";

export function SessionScreen({ params }: SessionScreenProps) {
  const { id } = use(params);
  const { data: session } = useSuspenseQuery(sessionQuery(id));
  const { retryNow } = useLabSocket(id, isActive(session));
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
  const view = labView(session, live);
  const content = panelContent(view, live, hasCluster);

  return (
    <LabFrame view={view} fill={content.kind === "cluster"}>
      {content.kind === "loading" && <Loading />}
      {content.kind === "stage" && <SessionStage {...content.text} over={content.over} />}
      {content.kind === "cluster" && (
        <>
          {content.reconnect && <ReconnectNotice {...content.reconnect} onRetry={retryNow} />}
          <PanelBoundary text={diagramCrashedText}>
            <TopologyCanvas stale={content.reconnect !== null} />
          </PanelBoundary>
        </>
      )}
    </LabFrame>
  );
}
