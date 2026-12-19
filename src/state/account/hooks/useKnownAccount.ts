import type { User } from "@kubernetes-learning-platform/contracts";
import { useQuery } from "@tanstack/react-query";
import { accountQuery } from "@/state/account/queries";

export function useKnownAccount(): User | null {
  return useQuery(accountQuery).data ?? null;
}
