import type { User } from "@kubernetes-learning-platform/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { accountQuery } from "@/state/account/queries";

export function useAccount(): User | null {
  return useSuspenseQuery(accountQuery).data;
}
