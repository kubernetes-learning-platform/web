import { EdgeState, EdgeType, Health } from "@kubernetes-learning-platform/contracts";
import { expect, it } from "vitest";
import {
  clusterSummary,
  flowGraph,
  hasSystemPods,
  keepsUnchanged,
  layoutGraph,
  withoutSystemPods,
} from "@/components/topology/utils";
import { emptyTopology, initialDiagramView } from "@/state/topology/constants";
import { applyTopology } from "@/state/topology/topologyReducer";
import { savedDiagramView } from "@/state/topology/utils";
import { diff, entity, runsOn, snapshot } from "./messages";

const nodes = ["cp", "w1", "w2"].map((name) => entity("Node", name));
const pods = [entity("Pod", "web-1"), entity("Pod", "web-2")];
const edges = [runsOn("web-1", "w1"), runsOn("web-2", "w2")];
const before = applyTopology(
  emptyTopology,
  snapshot({ revision: 1n, entities: [...nodes, ...pods], edges }),
);
const after = applyTopology(
  before,
  diff({
    fromRevision: 1n,
    toRevision: 2n,
    upsertedEntities: [entity("Pod", "web-1", Health.ERROR, "CrashLoopBackOff")],
  }),
);
const layout = new Map(nodes.map(({ id }, index) => [id, { x: index * 300, y: 0 }]));

it("lays out the same graph the same way, whatever order it arrived in", () => {
  const shuffled = applyTopology(
    emptyTopology,
    snapshot({
      revision: 1n,
      entities: [...pods, ...nodes].toReversed(),
      edges: edges.toReversed(),
    }),
  );
  expect(layoutGraph(shuffled)).toEqual(layoutGraph(before));
});

it("doesn't lay out again for a status", () => {
  expect(layoutGraph(after)).toEqual(layoutGraph(before));
});

it("keeps the objects of every card a diff didn't change", () => {
  const keep = keepsUnchanged();
  const first = keep(flowGraph(before, layout, "grey"));
  const second = keep(flowGraph(after, layout, "grey"));
  const changed = second.nodes.filter((node) => !first.nodes.includes(node)).map(({ id }) => id);
  expect(second.nodes).toHaveLength(5);
  expect(changed).toEqual(["web-1"]);
});

it("hides kube-system before the layout, with its edges and its missing targets", () => {
  const inSystem = <T extends { namespace: string }>(item: T) => ({
    ...item,
    namespace: "kube-system",
  });
  const withSystem = applyTopology(
    emptyTopology,
    snapshot({
      revision: 1n,
      entities: [
        ...nodes,
        ...pods,
        inSystem(entity("Pod", "coredns")),
        inSystem(entity("Ingress", "traefik")),
      ],
      edges: [
        ...edges,
        runsOn("coredns", "cp"),
        {
          id: "routes_to:traefik:Service kube-system/gone",
          type: EdgeType.ROUTES_TO,
          fromId: "traefik",
          missingTarget: "Service kube-system/gone",
          state: EdgeState.BROKEN,
        },
      ],
    }),
  );
  expect(hasSystemPods(withSystem)).toBe(true);
  expect(hasSystemPods(before)).toBe(false);
  expect(layoutGraph(withoutSystemPods(withSystem))).toEqual(layoutGraph(before));
  expect(withSystem.entities.size).toBe(7);
});

it.for([undefined, null, "text", {}, { systemPods: "yes" }])(
  "hides the system pods when the browser saved %o",
  (saved) => {
    expect(savedDiagramView(saved)).toEqual(initialDiagramView);
  },
);

it("says what needs attention in words", () => {
  expect(clusterSummary(before)).toBe("3 nodes. No problems.");
  expect(clusterSummary(after)).toBe("3 nodes. Needs attention: Pod web-1, CrashLoopBackOff.");
});

it("names every card for a screen reader", () => {
  const service = entity("Service", "web", Health.UNSPECIFIED);
  const topology = applyTopology(before, snapshot({ revision: 3n, entities: [...nodes, service] }));
  const { nodes: cards } = flowGraph(
    topology,
    new Map([...layout, ["web", { x: 0, y: 0 }]]),
    "grey",
  );
  expect(cards.map(({ ariaLabel }) => ariaLabel)).toEqual([
    "Service web, 0 endpoints",
    "Node cp, Running",
    "Node w1, Running",
    "Node w2, Running",
  ]);
});
