import type { EdgeState, EdgeType, Entity } from "@kubernetes-learning-platform/contracts";
import type { Edge, Node, OnInit, OnMoveStart, XYPosition } from "@xyflow/react";
import type { RefCallback } from "react";
import type { Topology } from "@/state/topology/types";

export type EntityData = {
  entity: Entity;
};

export type LaneData = EntityData & {
  pods: number;
};

export type BoxData = EntityData & {
  subtitle: string;
};

export type MissingData = {
  label: string;
};

export type LaneFlowNode = Node<LaneData, "lane">;

export type PodFlowNode = Node<EntityData, "pod">;

export type BoxFlowNode = Node<BoxData, "box">;

export type MissingFlowNode = Node<MissingData, "missing">;

export type TopologyFlowNode = LaneFlowNode | PodFlowNode | BoxFlowNode | MissingFlowNode;

export type TopologyEdgeData = {
  edgeType: EdgeType;
  state: EdgeState;
  traffic: boolean;
  points: XYPosition[] | null;
  mark: XYPosition | null;
};

export type TopologyFlowEdge = Edge<TopologyEdgeData, "topology">;

export type FlowGraph = {
  nodes: TopologyFlowNode[];
  edges: TopologyFlowEdge[];
};

export type Layout = ReadonlyMap<string, XYPosition>;

export type Lanes = {
  podLane: ReadonlyMap<string, string>;
  podsByLane: ReadonlyMap<string, readonly Entity[]>;
  slots: number;
};

export type Rect = XYPosition & {
  width: number;
  height: number;
};

export type Placed = {
  nodes: TopologyFlowNode[];
  rects: ReadonlyMap<string, Rect>;
  podLanes: ReadonlyMap<string, Rect>;
};

export type Spots = {
  slots: XYPosition[];
  area: Rect | null;
};

export type Route = {
  points: XYPosition[];
  mark: XYPosition | null;
  handles: [HandleSide, HandleSide];
};

export type HandleSide = "top" | "bottom" | "left" | "right";

export type CardOutline = {
  borderStyle: "solid" | "dashed" | "dotted";
  borderColor: string;
  borderWidth: string;
};

export type TopologyCanvasProps = {
  stale: boolean;
};

export type ClusterSummaryProps = {
  topology: Topology;
};

export type TopologyLayout = {
  layout: Layout | null;
  failed: boolean;
};

export type FollowGraph = {
  following: boolean;
  boxRef: RefCallback<HTMLDivElement>;
  onInit: OnInit<TopologyFlowNode, TopologyFlowEdge>;
  onMoveStart: OnMoveStart;
};

export type LayoutNoticeProps = {
  overDiagram: boolean;
};
