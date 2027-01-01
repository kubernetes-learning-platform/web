import { EdgeState, EdgeType, Health } from "@kubernetes-learning-platform/contracts";
import { Position, type XYPosition } from "@xyflow/react";
import type { LayoutOptions } from "elkjs/lib/elk-api";
import type { HealthStatus } from "@/components/status/types";
import { radii } from "@/theme/constants";
import type { CardOutline, HandleSide } from "./types";

export const nodeKind = "Node";

export const podKind = "Pod";

export const card = { width: 216, height: 56 } as const;

export const lane = {
  width: 248,
  header: 48,
  footer: 56,
  gap: 8,
} as const;

export const partitions: ReadonlyMap<string, number> = new Map([
  ["Ingress", 0],
  ["HTTPRoute", 0],
  ["Gateway", 0],
  ["Service", 1],
  [nodeKind, 2],
  [podKind, 2],
  ["ReplicaSet", 3],
  ["StatefulSet", 3],
  ["DaemonSet", 3],
  ["Job", 3],
  ["Deployment", 4],
  ["CronJob", 4],
]);

export const otherPartition = 3;

export const spacing = { node: 48, layer: 72, padding: 24 } as const;

export const layoutOptions: LayoutOptions = {
  "elk.algorithm": "layered",
  "elk.direction": "DOWN",
  "elk.partitioning.activate": "true",
  "elk.spacing.nodeNode": String(spacing.node),
  "elk.layered.spacing.nodeNodeBetweenLayers": String(spacing.layer),
  "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
  "elk.layered.crossingMinimization.forceNodeModelOrder": "true",
  "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
  "elk.padding": `[top=${spacing.padding},left=${spacing.padding},bottom=${spacing.padding},right=${spacing.padding}]`,
};

export const trafficEdges: ReadonlySet<EdgeType> = new Set([EdgeType.ROUTES_TO, EdgeType.SELECTS]);

export const dash = "4 5";

export const markerOffsets: Record<Position, XYPosition> = {
  [Position.Top]: { x: 0, y: -22 },
  [Position.Bottom]: { x: 0, y: 22 },
  [Position.Left]: { x: -22, y: 0 },
  [Position.Right]: { x: 22, y: 0 },
};

export const cardStyle = {
  display: "flex",
  alignItems: "center",
  gap: 1.25,
  width: "100%",
  height: "100%",
  px: 1.5,
  py: 1,
  boxSizing: "border-box",
  borderRadius: `${radii.card}px`,
  bgcolor: "surface.raised",
  typography: "caption",
  color: "text.secondary",
  whiteSpace: "nowrap",
  overflow: "hidden",
} as const;

export const nameStyle = {
  display: "block",
  overflow: "hidden",
  textOverflow: "ellipsis",
  typography: "code",
  fontSize: 13,
  lineHeight: "17px",
  fontWeight: 600,
  color: "text.primary",
} as const;

export const missingOutline = {
  borderStyle: "dashed",
  borderColor: "line.strong",
  borderWidth: "1px",
  bgcolor: "transparent",
} as const;

export const endpointMark = {
  position: "absolute",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: 18,
  height: 18,
  borderRadius: "50%",
  bgcolor: "background.paper",
  pointerEvents: "none",
} as const;

export const edgeWidth = 1.5;

export const edgeRadius = 8;

export const route = { channelGap: 14, markGap: 18 } as const;

export const arrowSize = 14;

export const plainOutline: CardOutline = {
  borderStyle: "solid",
  borderColor: "divider",
  borderWidth: "1px",
};

export const outlines: Record<Health, CardOutline> = {
  [Health.UNSPECIFIED]: plainOutline,
  [Health.OK]: plainOutline,
  [Health.PROGRESSING]: { borderStyle: "dashed", borderColor: "line.strong", borderWidth: "1px" },
  [Health.WARNING]: plainOutline,
  [Health.ERROR]: { borderStyle: "solid", borderColor: "error.main", borderWidth: "1.5px" },
  [Health.UNKNOWN]: plainOutline,
  [Health.TERMINATING]: { borderStyle: "dotted", borderColor: "line.strong", borderWidth: "1px" },
};

export const endpointLooks: Record<EdgeState, HealthStatus | null> = {
  [EdgeState.UNSPECIFIED]: null,
  [EdgeState.OK]: { shape: "dot", color: "success.main" },
  [EdgeState.NOT_READY]: { shape: "cross", color: "error.main" },
  [EdgeState.BROKEN]: { shape: "cross", color: "error.main" },
};

export const edgeVerbs: Record<EdgeType, string> = {
  [EdgeType.UNSPECIFIED]: "is linked to",
  [EdgeType.OWNS]: "manages",
  [EdgeType.RUNS_ON]: "runs on",
  [EdgeType.ROUTES_TO]: "routes traffic to",
  [EdgeType.SELECTS]: "routes traffic to",
  [EdgeType.MOUNTS]: "mounts",
  [EdgeType.USES]: "uses",
};

export const roleFact = "Role";

export const addressFact = "Internal IP";

export const pathFact = "Path";

export const missingPrefix = "missing:";

export const systemNamespace = "kube-system";

export const systemPodsLabel = "System pods";

export const systemPodsHint = "Show or hide what Kubernetes itself runs, in kube-system";

export const staleOpacity = 0.75;

export const zoom = { min: 0.25, max: 1.5 } as const;

export const fitPadding = 32;

export const fitOptions = { padding: fitPadding, maxZoom: 1 } as const;

export const refitDuration = 300;

export const layoutFailedText = "The diagram couldn’t be drawn. Reload the page to try again.";

export const layoutStaleText =
  "The diagram couldn’t be updated, so it may be out of date. Reload the page to try again.";

export const diagramCrashedText = "The diagram stopped working. The rest of the lab still runs.";

export const diagramLabel = "Your cluster";

export const diagramRole = "cluster diagram";

export const flowLabels = {
  "node.a11yDescription.default": "",
  "node.a11yDescription.keyboardDisabled": "",
  "edge.a11yDescription.default": "",
} as const;

export const hiddenText = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

export const unhealthy: ReadonlySet<Health> = new Set([
  Health.WARNING,
  Health.ERROR,
  Health.UNKNOWN,
]);

export const handleSides: readonly HandleSide[] = ["top", "bottom", "left", "right"];

export const handlePositions: Record<HandleSide, Position> = {
  top: Position.Top,
  bottom: Position.Bottom,
  left: Position.Left,
  right: Position.Right,
};

export const hiddenHandle = { opacity: 0, pointerEvents: "none" } as const;
