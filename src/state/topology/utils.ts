import type { ServerMessage } from "@kubernetes-learning-platform/contracts";
import { initialDiagramView } from "./constants";
import type { DiagramView, Groups, TopologyMessage } from "./types";

export function isTopologyMessage(body: ServerMessage["body"]): body is TopologyMessage {
  return body.case === "topologySnapshot" || body.case === "topologyDiff";
}

export function patch<T extends { id: string }>(
  current: ReadonlyMap<string, T>,
  removedIds: readonly string[],
  upserted: readonly T[],
): ReadonlyMap<string, T> {
  if (removedIds.length === 0 && upserted.length === 0) {
    return current;
  }

  const next = new Map(current);
  for (const id of removedIds) {
    next.delete(id);
  }
  for (const item of upserted) {
    next.set(item.id, item);
  }
  return next;
}

export function savedDiagramView(saved: unknown): DiagramView {
  const view: Partial<Record<keyof DiagramView, unknown>> =
    typeof saved === "object" && saved !== null ? saved : {};
  return {
    systemPods:
      typeof view.systemPods === "boolean" ? view.systemPods : initialDiagramView.systemPods,
  };
}

export function groupedBy<T>(keysOf: (item: T) => readonly string[]) {
  const cache = new WeakMap<ReadonlyMap<string, T>, Groups<T>>();
  let latest: Groups<T> = new Map();

  return (items: ReadonlyMap<string, T>): Groups<T> => {
    const cached = cache.get(items);
    if (cached) {
      return cached;
    }

    const groups = keepUnchanged(latest, group(items, keysOf));
    cache.set(items, groups);
    latest = groups;
    return groups;
  };
}

function group<T>(
  items: ReadonlyMap<string, T>,
  keysOf: (item: T) => readonly string[],
): Groups<T> {
  const groups = new Map<string, T[]>();
  for (const item of items.values()) {
    for (const key of keysOf(item)) {
      const list = groups.get(key);
      if (list) {
        list.push(item);
      } else {
        groups.set(key, [item]);
      }
    }
  }
  return groups;
}

function keepUnchanged<T>(previous: Groups<T>, next: Groups<T>): Groups<T> {
  const groups = new Map<string, readonly T[]>();
  for (const [key, list] of next) {
    const before = previous.get(key);
    groups.set(key, before && sameItems(before, list) ? before : list);
  }
  return groups;
}

function sameItems<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, i) => item === b[i]);
}
