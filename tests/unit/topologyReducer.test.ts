import { expect, it } from "vitest";
import { emptyTopology } from "@/state/topology/constants";
import { applyTopology } from "@/state/topology/topologyReducer";
import { diff, entity, snapshot } from "./messages";

const first = applyTopology(
  emptyTopology,
  snapshot({ revision: 4n, entities: [entity("Node", "cp"), entity("Pod", "web-1")] }),
);

it("takes a snapshot even at an older revision", () => {
  const next = applyTopology(first, snapshot({ revision: 1n, entities: [entity("Node", "w1")] }));
  expect(next.revision).toBe(1n);
  expect([...next.entities.keys()]).toEqual(["w1"]);
});

it("applies a diff that starts at the current revision, and keeps what it didn't touch", () => {
  const next = applyTopology(
    first,
    diff({
      fromRevision: 4n,
      toRevision: 5n,
      removedEntityIds: ["web-1"],
      upsertedEntities: [entity("Pod", "web-2")],
    }),
  );
  expect(next.revision).toBe(5n);
  expect([...next.entities.keys()]).toEqual(["cp", "web-2"]);
  expect(next.entities.get("cp")).toBe(first.entities.get("cp"));
  expect([...first.entities.keys()]).toEqual(["cp", "web-1"]);
});

it("ignores a stale diff", () => {
  expect(applyTopology(first, diff({ fromRevision: 2n, toRevision: 4n }))).toBe(first);
});

it("asks for a snapshot after a gap, and ignores diffs until it comes", () => {
  const gap = applyTopology(first, diff({ fromRevision: 6n, toRevision: 7n }));
  expect(gap.needsResync).toBe(true);
  expect(gap.entities).toBe(first.entities);
  expect(applyTopology(gap, diff({ fromRevision: 4n, toRevision: 5n }))).toBe(gap);
  expect(applyTopology(gap, snapshot({ revision: 7n })).needsResync).toBe(false);
});

it("treats a diff before the first snapshot as a gap", () => {
  expect(applyTopology(emptyTopology, diff({ fromRevision: 1n, toRevision: 2n })).needsResync).toBe(
    true,
  );
});
