import {
  type Edge,
  EdgeState,
  EdgeType,
  type Entity,
  Health,
} from "@kubernetes-learning-platform/contracts";
import { MarkerType, type Position, type Viewport, type XYPosition } from "@xyflow/react";
import type { ElkExtendedEdge, ElkNode } from "elkjs/lib/elk-api";
import { healthStatuses, pullReasons, pullStatus } from "@/components/status/constants";
import type { HealthStatus } from "@/components/status/types";
import type { Topology } from "@/state/topology/types";
import {
  addressFact,
  arrowSize,
  card,
  edgeVerbs,
  lane,
  layoutOptions,
  markerOffsets,
  missingPrefix,
  nodeKind,
  otherPartition,
  outlines,
  partitions,
  pathFact,
  podKind,
  roleFact,
  route,
  spacing,
  systemNamespace,
  trafficEdges,
  unhealthy,
} from "./constants";
import type {
  CardOutline,
  FlowGraph,
  HandleSide,
  Lanes,
  Layout,
  Placed,
  Rect,
  Route,
  Spots,
  TopologyFlowEdge,
  TopologyFlowNode,
} from "./types";

export function hasSystemPods(topology: Topology): boolean {
  return [...topology.entities.values()].some((entity) => entity.namespace === systemNamespace);
}

export function withoutSystemPods(topology: Topology): Topology {
  const entities = new Map(
    [...topology.entities].filter(([, entity]) => entity.namespace !== systemNamespace),
  );
  const edges = new Map(
    [...topology.edges].filter(
      ([, edge]) => entities.has(edge.fromId) && (!edge.toId || entities.has(edge.toId)),
    ),
  );
  return { ...topology, entities, edges };
}

export function layoutGraph(topology: Topology): ElkNode {
  const lanes = lanesOf(topology);
  const height = laneHeight(lanes.slots);
  const blocks = new Map<string, string>();
  const partitionById = new Map<string, number>();
  const children: ElkNode[] = [];

  function add(id: string, kind: string, width: number, blockHeight: number) {
    const partition = partitionOf(kind);
    children.push({
      id,
      width,
      height: blockHeight,
      layoutOptions: { "elk.partitioning.partition": String(partition) },
    });
    blocks.set(id, id);
    partitionById.set(id, partition);
  }

  for (const entity of sortedEntities(topology)) {
    const laneId = lanes.podLane.get(entity.id);
    if (laneId) {
      blocks.set(entity.id, laneId);
    } else if (entity.kind === nodeKind) {
      add(entity.id, entity.kind, lane.width, height);
    } else if (entity.kind !== podKind) {
      add(entity.id, entity.kind, card.width, card.height);
    }
  }
  for (const [id, target] of missingTargets(topology)) {
    add(id, kindOfTarget(target), card.width, card.height);
  }

  const edges: ElkExtendedEdge[] = [];
  const seen = new Set<string>();
  for (const edge of sortedEdges(topology)) {
    if (isContainment(edge, lanes)) {
      continue;
    }
    const from = blocks.get(edge.fromId);
    const to = blocks.get(targetOf(edge));
    if (!from || !to || from === to) {
      continue;
    }
    const forward = (partitionById.get(from) ?? 0) <= (partitionById.get(to) ?? 0);
    const [source, target] = forward ? [from, to] : [to, from];
    const id = `${source}>${target}`;
    if (!seen.has(id)) {
      seen.add(id);
      edges.push({ id, sources: [source], targets: [target] });
    }
  }

  return { id: "topology", layoutOptions, children, edges };
}

export function positionsOf(graph: ElkNode): Layout {
  const positions = new Map<string, XYPosition>();
  for (const child of graph.children ?? []) {
    positions.set(child.id, { x: child.x ?? 0, y: child.y ?? 0 });
  }
  return positions;
}

export function flowGraph(topology: Topology, layout: Layout, arrowColor: string): FlowGraph {
  const lanes = lanesOf(topology);
  const placed = placeNodes(topology, layout, lanes);
  return { nodes: placed.nodes, edges: flowEdges(topology, placed, lanes, arrowColor) };
}

export function keepsUnchanged(): (next: FlowGraph) => FlowGraph {
  let nodes = new Map<string, TopologyFlowNode>();
  let edges = new Map<string, TopologyFlowEdge>();

  return (next) => {
    const graph = {
      nodes: next.nodes.map((node) => unchanged(nodes.get(node.id), node)),
      edges: next.edges.map((edge) => unchanged(edges.get(edge.id), edge)),
    };
    nodes = new Map(graph.nodes.map((node) => [node.id, node]));
    edges = new Map(graph.edges.map((edge) => [edge.id, edge]));
    return graph;
  };
}

export function clusterSummary(topology: Topology): string {
  const entities = sortedEntities(topology);
  const nodes = entities.filter((entity) => entity.kind === nodeKind).length;
  const count = nodes === 1 ? "1 node" : `${nodes} nodes`;
  const problems = entities
    .filter((entity) => unhealthy.has(entity.status?.health ?? Health.UNSPECIFIED))
    .map((entity) => `${entity.kind} ${entity.name}, ${statusWords(entity)}`);
  return problems.length === 0
    ? `${count}. No problems.`
    : `${count}. Needs attention: ${problems.join("; ")}.`;
}

export function entityLook(entity: Entity): HealthStatus {
  const status = entity.status;
  if (status && pullReasons.has(status.reason)) {
    return pullStatus;
  }
  return healthStatuses[status?.health ?? Health.UNSPECIFIED];
}

export function outlineOf(entity: Entity): CardOutline {
  return outlines[entity.status?.health ?? Health.UNSPECIFIED];
}

export function statusWords(entity: Entity): string {
  return entity.status?.reason || entity.status?.phase || "Unknown";
}

export function isTerminating(entity: Entity): boolean {
  return entity.status?.health === Health.TERMINATING;
}

export function isFailing(entity: Entity): boolean {
  return entity.status?.health === Health.ERROR;
}

export function nodeRole(entity: Entity): string {
  return factOf(entity, roleFact).replaceAll("-", " ");
}

export function nodeAddress(entity: Entity): string {
  return factOf(entity, addressFact);
}

export function podCount(count: number): string {
  return count === 1 ? "1 pod" : `${count} pods`;
}

export function markerPoint(x: number, y: number, side: Position): XYPosition {
  const offset = markerOffsets[side];
  return { x: x + offset.x, y: y + offset.y };
}

function boxDetail(entity: Entity, topology: Topology): string {
  const { kind, status } = entity;
  if (kind === "Service") {
    const count = endpointCount(topology, entity.id);
    return `${count} ${count === 1 ? "endpoint" : "endpoints"}`;
  }
  if (kind === "Ingress") {
    const path = factOf(entity, pathFact);
    return path && `path ${path}`;
  }
  if (status?.desired === undefined) {
    return "";
  }
  return kind === "ReplicaSet"
    ? `${status.desired} desired`
    : `${status.ready ?? 0} of ${status.desired} ready`;
}

function placeNodes(topology: Topology, layout: Layout, lanes: Lanes): Placed {
  const height = laneHeight(lanes.slots);
  const nodes: TopologyFlowNode[] = [];
  const rects = new Map<string, Rect>();
  const podLanes = new Map<string, Rect>();
  const laneRects: Rect[] = [];
  const waiting: Entity[] = [];

  for (const entity of sortedEntities(topology)) {
    if (lanes.podLane.has(entity.id)) {
      continue;
    }
    if (entity.kind === podKind) {
      waiting.push(entity);
      continue;
    }
    const position = layout.get(entity.id);
    if (!position) {
      continue;
    }

    if (entity.kind === nodeKind) {
      const laneRect = { ...position, width: lane.width, height };
      const pods = lanes.podsByLane.get(entity.id) ?? [];
      nodes.push({
        id: entity.id,
        type: "lane",
        position,
        width: lane.width,
        height,
        data: { entity, pods: pods.length },
        ariaLabel: `${entity.kind} ${entity.name}, ${statusWords(entity)}`,
      });
      rects.set(entity.id, laneRect);
      laneRects.push(laneRect);
      pods.forEach((pod, index) => {
        const slot = {
          x: (lane.width - card.width) / 2,
          y: lane.header + index * (card.height + lane.gap),
        };
        nodes.push({
          id: pod.id,
          type: "pod",
          parentId: entity.id,
          extent: "parent",
          position: slot,
          width: card.width,
          height: card.height,
          data: { entity: pod },
          ariaLabel: `${pod.kind} ${pod.name} on ${entity.name}, ${statusWords(pod)}`,
        });
        rects.set(pod.id, { x: position.x + slot.x, y: position.y + slot.y, ...card });
        podLanes.set(pod.id, laneRect);
      });
    } else {
      const detail = boxDetail(entity, topology);
      nodes.push({
        id: entity.id,
        type: "box",
        position,
        ...card,
        data: { entity, subtitle: [entity.kind, detail].filter(Boolean).join(" · ") },
        ariaLabel: [`${entity.kind} ${entity.name}`, detail].filter(Boolean).join(", "),
      });
      rects.set(entity.id, { ...position, ...card });
    }
  }

  for (const [id, target] of missingTargets(topology)) {
    const position = layout.get(id);
    if (position) {
      nodes.push({
        id,
        type: "missing",
        position,
        ...card,
        data: { label: target },
        ariaLabel: `${target}, which doesn’t exist`,
      });
      rects.set(id, { ...position, ...card });
    }
  }

  const spots = waitingSpots(waiting.length, laneRects, [...rects.values()]);
  waiting.forEach((pod, index) => {
    const spot = spots.slots[index];
    if (!spot) {
      return;
    }
    nodes.push({
      id: pod.id,
      type: "pod",
      position: spot,
      ...card,
      data: { entity: pod },
      ariaLabel: `${pod.kind} ${pod.name}, ${statusWords(pod)}, not on a node yet`,
    });
    rects.set(pod.id, { ...spot, ...card });
    if (spots.area) {
      podLanes.set(pod.id, spots.area);
    }
  });

  return { nodes, rects, podLanes };
}

function waitingSpots(count: number, laneRects: readonly Rect[], taken: readonly Rect[]): Spots {
  const slots: XYPosition[] = [];
  if (count === 0) {
    return { slots, area: null };
  }
  if (laneRects.length === 0) {
    for (let index = 0; index < count; index += 1) {
      slots.push({ x: spacing.padding + index * (card.width + spacing.node), y: spacing.padding });
    }
    return { slots, area: null };
  }

  const right = Math.max(...laneRects.map((rect) => rect.x + rect.width));
  const top = Math.min(...laneRects.map((rect) => rect.y));
  const bottom = Math.max(...laneRects.map((rect) => rect.y + rect.height));
  const y = top - spacing.layer - card.height;
  const occupied = taken.filter((rect) => rect.y < top);
  let x = right - card.width;
  while (slots.length < count) {
    const spot = { x, y, ...card };
    if (!occupied.some((rect) => overlaps(rect, spot))) {
      slots.push({ x, y });
      occupied.push(spot);
    }
    x -= card.width + spacing.node;
  }

  const left = Math.min(...slots.map((slot) => slot.x));
  return { slots, area: { x: left, y, width: right - left, height: bottom - y } };
}

function overlaps(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width + spacing.node / 2 &&
    b.x < a.x + a.width + spacing.node / 2 &&
    a.y < b.y + b.height &&
    b.y < a.y + a.height
  );
}

function flowEdges(
  topology: Topology,
  placed: Placed,
  lanes: Lanes,
  arrowColor: string,
): TopologyFlowEdge[] {
  const edges: TopologyFlowEdge[] = [];
  for (const edge of sortedEdges(topology)) {
    const target = targetOf(edge);
    const from = placed.rects.get(edge.fromId);
    const to = placed.rects.get(target);
    if (isContainment(edge, lanes) || !from || !to || edge.fromId === target) {
      continue;
    }
    const traffic = trafficEdges.has(edge.type);
    const route = routeOf(
      from,
      to,
      placed.podLanes.get(edge.fromId),
      placed.podLanes.get(target),
      traffic,
    );
    const [sourceHandle, targetHandle] =
      route?.handles ?? handlesBetween(centerOf(from), centerOf(to));
    const sourceName = topology.entities.get(edge.fromId)?.name ?? edge.fromId;
    const targetName = topology.entities.get(target)?.name ?? edge.missingTarget;
    const label = `${sourceName} ${edgeVerbs[edge.type]} ${targetName}`;
    const broken = edge.state === EdgeState.BROKEN;
    edges.push({
      id: edge.id,
      type: "topology",
      source: edge.fromId,
      target,
      sourceHandle,
      targetHandle,
      ariaLabel: broken ? `${label}, which doesn’t exist` : label,
      markerEnd: broken
        ? undefined
        : { type: MarkerType.ArrowClosed, color: arrowColor, width: arrowSize, height: arrowSize },
      data: {
        edgeType: edge.type,
        state: edge.state,
        traffic,
        points: route?.points ?? null,
        mark: route?.mark ?? null,
      },
    });
  }
  return edges;
}

function routeOf(
  from: Rect,
  to: Rect,
  fromLane: Rect | undefined,
  toLane: Rect | undefined,
  traffic: boolean,
): Route | null {
  if (toLane && toLane !== fromLane) {
    return laneRoute(from, to, toLane, traffic);
  }
  if (fromLane && fromLane !== toLane) {
    const route = laneRoute(to, from, fromLane, traffic);
    return (
      route && {
        points: [...route.points].reverse(),
        mark: null,
        handles: [route.handles[1], route.handles[0]],
      }
    );
  }
  return null;
}

function laneRoute(other: Rect, pod: Rect, laneRect: Rect, traffic: boolean): Route | null {
  const side: HandleSide = traffic ? "left" : "right";
  const channelX = traffic
    ? laneRect.x - route.channelGap
    : laneRect.x + laneRect.width + route.channelGap;
  const podX = traffic ? pod.x : pod.x + pod.width;
  const podY = pod.y + pod.height / 2;
  const otherX = other.x + other.width / 2;
  const laneBottom = laneRect.y + laneRect.height;

  if (other.y + other.height <= laneRect.y) {
    const start = { x: otherX, y: other.y + other.height };
    const busY = (start.y + laneRect.y) / 2;
    return {
      points: [
        start,
        { x: otherX, y: busY },
        { x: channelX, y: busY },
        { x: channelX, y: podY },
        { x: podX, y: podY },
      ],
      mark: { x: channelX, y: laneRect.y - route.markGap },
      handles: ["bottom", side],
    };
  }
  if (other.y >= laneBottom) {
    const start = { x: otherX, y: other.y };
    const busY = (laneBottom + other.y) / 2;
    return {
      points: [
        start,
        { x: otherX, y: busY },
        { x: channelX, y: busY },
        { x: channelX, y: podY },
        { x: podX, y: podY },
      ],
      mark: { x: channelX, y: laneBottom + route.markGap },
      handles: ["top", side],
    };
  }
  return null;
}

export function boundsOf(nodes: readonly TopologyFlowNode[]): Rect | null {
  const outer = nodes.filter((node) => !node.parentId);
  if (outer.length === 0) {
    return null;
  }
  const left = Math.min(...outer.map((node) => node.position.x));
  const top = Math.min(...outer.map((node) => node.position.y));
  const right = Math.max(...outer.map((node) => node.position.x + (node.width ?? 0)));
  const bottom = Math.max(...outer.map((node) => node.position.y + (node.height ?? 0)));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

export function visibleArea(viewport: Viewport, width: number, height: number): Rect {
  return {
    x: -viewport.x / viewport.zoom,
    y: -viewport.y / viewport.zoom,
    width: width / viewport.zoom,
    height: height / viewport.zoom,
  };
}

export function contains(outer: Rect, inner: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

export function roundedPath(points: readonly XYPosition[], radius: number): string {
  const [first] = points;
  if (!first) {
    return "";
  }
  const parts = [`M ${first.x} ${first.y}`];
  for (let index = 1; index < points.length; index += 1) {
    const corner = points[index];
    const previous = points[index - 1];
    const next = points[index + 1];
    if (!corner || !previous) {
      continue;
    }
    if (!next) {
      parts.push(`L ${corner.x} ${corner.y}`);
      continue;
    }
    const bend = Math.min(radius, distance(previous, corner) / 2, distance(corner, next) / 2);
    const into = towards(corner, previous, bend);
    const out = towards(corner, next, bend);
    parts.push(`L ${into.x} ${into.y}`, `Q ${corner.x} ${corner.y} ${out.x} ${out.y}`);
  }
  return parts.join(" ");
}

export function endMark(points: readonly XYPosition[]): XYPosition | null {
  const end = points.at(-1);
  const before = points.at(-2);
  if (!end || !before) {
    return null;
  }
  return towards(end, before, Math.min(route.markGap, distance(before, end) / 2));
}

function distance(a: XYPosition, b: XYPosition): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

function towards(from: XYPosition, to: XYPosition, length: number): XYPosition {
  const total = distance(from, to);
  if (total === 0) {
    return from;
  }
  return {
    x: from.x + ((to.x - from.x) / total) * length,
    y: from.y + ((to.y - from.y) / total) * length,
  };
}

function lanesOf(topology: Topology): Lanes {
  const podLane = new Map<string, string>();
  for (const edge of topology.edges.values()) {
    if (
      edge.type === EdgeType.RUNS_ON &&
      topology.entities.get(edge.fromId)?.kind === podKind &&
      topology.entities.get(edge.toId)?.kind === nodeKind
    ) {
      podLane.set(edge.fromId, edge.toId);
    }
  }

  const podsByLane = new Map<string, Entity[]>();
  for (const [podId, laneId] of podLane) {
    const pod = topology.entities.get(podId);
    if (pod) {
      podsByLane.set(laneId, [...(podsByLane.get(laneId) ?? []), pod]);
    }
  }

  let slots = 1;
  for (const pods of podsByLane.values()) {
    pods.sort(byName);
    slots = Math.max(slots, pods.length);
  }
  return { podLane, podsByLane, slots };
}

function laneHeight(slots: number): number {
  return lane.header + slots * card.height + (slots - 1) * lane.gap + lane.footer;
}

function isContainment(edge: Edge, lanes: Lanes): boolean {
  return edge.type === EdgeType.RUNS_ON && lanes.podLane.get(edge.fromId) === edge.toId;
}

function targetOf(edge: Edge): string {
  if (edge.toId) {
    return edge.toId;
  }
  return edge.missingTarget ? missingPrefix + edge.missingTarget : "";
}

function missingTargets(topology: Topology): Map<string, string> {
  const targets = new Map<string, string>();
  for (const edge of sortedEdges(topology)) {
    if (!edge.toId && edge.missingTarget) {
      targets.set(missingPrefix + edge.missingTarget, edge.missingTarget);
    }
  }
  return targets;
}

function kindOfTarget(target: string): string {
  return target.split(" ")[0] ?? "";
}

function endpointCount(topology: Topology, serviceId: string): number {
  let count = 0;
  for (const edge of topology.edges.values()) {
    if (
      edge.fromId === serviceId &&
      edge.type === EdgeType.SELECTS &&
      edge.state === EdgeState.OK
    ) {
      count += 1;
    }
  }
  return count;
}

function handlesBetween(from: XYPosition, to: XYPosition): [HandleSide, HandleSide] {
  if (Math.abs(to.y - from.y) > card.height / 2) {
    return to.y > from.y ? ["bottom", "top"] : ["top", "bottom"];
  }
  return to.x > from.x ? ["right", "left"] : ["left", "right"];
}

function centerOf(rect: Rect): XYPosition {
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

function factOf(entity: Entity, key: string): string {
  return entity.facts.find((fact) => fact.key === key)?.value ?? "";
}

function partitionOf(kind: string): number {
  return partitions.get(kind) ?? otherPartition;
}

function sortedEntities(topology: Topology): Entity[] {
  return [...topology.entities.values()].sort(
    (a, b) =>
      partitionOf(a.kind) - partitionOf(b.kind) || compareText(a.kind, b.kind) || byName(a, b),
  );
}

function sortedEdges(topology: Topology): Edge[] {
  return [...topology.edges.values()].sort((a, b) => compareText(a.id, b.id));
}

function byName(a: Entity, b: Entity): number {
  return (
    compareText(a.name, b.name) || compareText(a.namespace, b.namespace) || compareText(a.id, b.id)
  );
}

function unchanged<T extends object>(before: T | undefined, after: T): T {
  return before && sameValue(before, after) ? before : after;
}

function sameValue(a: unknown, b: unknown, depth = 4): boolean {
  if (Object.is(a, b)) {
    return true;
  }
  if (depth === 0 || !isRecord(a) || !isRecord(b) || isEntity(a) || isEntity(b)) {
    return false;
  }
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.hasOwn(b, key) && sameValue(a[key], b[key], depth - 1))
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEntity(value: Record<string, unknown>): boolean {
  return "$typeName" in value;
}

function compareText(a: string, b: string): number {
  if (a === b) {
    return 0;
  }
  return a < b ? -1 : 1;
}
