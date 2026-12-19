import type { EdgeTypes, NodeTypes } from "@xyflow/react";
import { BoxNode } from "./BoxNode";
import { LaneNode } from "./LaneNode";
import { MissingNode } from "./MissingNode";
import { PodNode } from "./PodNode";
import { TopologyEdge } from "./TopologyEdge";

export const nodeTypes: NodeTypes = {
  lane: LaneNode,
  pod: PodNode,
  box: BoxNode,
  missing: MissingNode,
};

export const edgeTypes: EdgeTypes = { topology: TopologyEdge };
