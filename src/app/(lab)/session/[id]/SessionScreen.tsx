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
import { useTerminalViewStore } from "@/state/terminal/terminalViewStore";
import { useTopologyStore } from "@/state/topology/topologyStore";
import { useLabSocket } from "./hooks/useLabSocket";
import { useTerminalLink } from "./hooks/useTerminalLink";
import { LabFrame } from "./LabFrame";
import { QueueStage } from "./QueueStage";
import { ReconnectNotice } from "./ReconnectNotice";
import { SessionStage } from "./SessionStage";
import { StartingStage } from "./StartingStage";
import { TerminalPanel } from "./TerminalPanel";
import type { SessionScreenProps } from "./types";
import { labView, panelContent, terminalReady } from "./utils";

export function SessionScreen({ params }: SessionScreenProps) {
  const { id } = use(params);
  const { data: session } = useSuspenseQuery(sessionQuery(id));
  const { retryNow, send } = useLabSocket(id, isActive(session));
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
  const ready = terminalReady(view, live);
  const terminal = useTerminalLink(send, ready);
  const maximized = useTerminalViewStore((store) => store.maximized);

  return (
    <LabFrame
      view={view}
      fill={content.kind === "cluster"}
      maximized={maximized && content.kind === "cluster"}
      terminal={content.kind === "cluster" && <TerminalPanel paused={!ready} {...terminal} />}
    >
      {content.kind === "loading" && <Loading />}
      {content.kind === "stage" && <SessionStage {...content.text} over={content.over} />}
      {content.kind === "queued" && <QueueStage session={session} place={content.place} />}
      {content.kind === "starting" && <StartingStage lines={content.lines} />}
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
