import { useSyncExternalStore } from "react";
import { neverChanges } from "@/components/data/utils";

export function useInBrowser(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}
