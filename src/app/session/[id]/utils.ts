import { timestampDate } from "@bufbuild/protobuf/wkt";
import {
  type Entity,
  Health,
  type Session,
  SessionPhase,
  type SessionStatus,
} from "@kubernetes-learning-platform/contracts";
import { activePhases } from "@/lib/session/constants";
import { sessionTitle } from "@/lib/session/utils";
import { notAllowedClose } from "@/lib/socket/constants";
import {
  clockFormat,
  closedText,
  clusterPhases,
  healthStatuses,
  kindOrder,
  stageTexts,
  unopenedTitle,
} from "./constants";
import type { HealthStatus, LabView, LiveSession, PanelContent, SessionState } from "./types";

export function labView(session: Session, live: LiveSession): LabView {
  const { status } = live;
  const lost = isLost(live);
  const phase = lost ? SessionPhase.RECONNECTING : (status?.phase ?? session.phase);
  return {
    title: sessionTitle(session),
    phase,
    startedAt: status?.startedAt ?? session.startedAt,
    detail: statusDetail(phase, status, lost ? live.attempt : null),
  };
}

export function panelContent(
  state: SessionState,
  view: LabView | null,
  live: LiveSession,
  hasCluster: boolean,
): PanelContent {
  if (state.status === "failed") {
    return { kind: "stage", text: { title: unopenedTitle, text: state.error.message }, over: true };
  }

  if (!view || live.closeCode === notAllowedClose) {
    return { kind: "loading" };
  }

  if (live.connection === "stopped" && activePhases.has(view.phase)) {
    return { kind: "stage", text: closedText, over: true };
  }

  if (clusterPhases.has(view.phase)) {
    if (hasCluster) {
      return { kind: "cluster", reconnect: reconnectInfo(view, live) };
    }
    if (view.phase === SessionPhase.LIVE) {
      return { kind: "loading" };
    }
  }

  return { kind: "stage", text: stageTexts[view.phase], over: !activePhases.has(view.phase) };
}

export function lastStateText(since: Date | null): string {
  return since
    ? `Showing the last state received at ${since.toLocaleTimeString(undefined, clockFormat)}`
    : "Showing the last state received";
}

export function kindsIn(entities: ReadonlyMap<string, Entity>): string[] {
  const kinds = new Set<string>();
  for (const entity of entities.values()) {
    kinds.add(entity.kind);
  }
  return [...kinds].sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
}

export function healthStatus(entity: Entity): HealthStatus {
  return healthStatuses[entity.status?.health ?? Health.UNSPECIFIED];
}

export function entityText(entity: Entity): string {
  const { status } = entity;
  const parts: string[] = [];
  if (status?.phase) {
    parts.push(status.phase);
  }
  if (status?.reason) {
    parts.push(status.reason);
  }
  if (status?.desired !== undefined) {
    parts.push(`${status.ready ?? 0} of ${status.desired} ready`);
  }
  return parts.join(" · ");
}

function isLost(live: LiveSession): boolean {
  return (
    live.connection === "retrying" && live.status !== null && activePhases.has(live.status.phase)
  );
}

function statusDetail(
  phase: SessionPhase,
  status: SessionStatus | null,
  attempt: number | null,
): string | null {
  if (phase === SessionPhase.QUEUED && status?.queuePosition !== undefined) {
    return `position ${status.queuePosition}`;
  }
  if (phase === SessionPhase.RECONNECTING) {
    const count = attempt ?? status?.reconnectAttempt;
    return count ? `attempt ${count}` : null;
  }
  return null;
}

function reconnectInfo(view: LabView, live: LiveSession) {
  if (view.phase !== SessionPhase.RECONNECTING) {
    return null;
  }
  if (isLost(live)) {
    return { since: live.lostAt, canRetry: true };
  }
  const lastStateAt = live.status?.lastStateAt;
  return { since: lastStateAt ? timestampDate(lastStateAt) : null, canRetry: false };
}

function rank(kind: string): number {
  const index = kindOrder.indexOf(kind);
  return index === -1 ? kindOrder.length : index;
}
