import type { Session } from "@kubernetes-learning-platform/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { LeaveQueue } from "@/app/(lab)/session/[id]/types";
import { endSession } from "@/lib/session/utils";
import { isSignedOutError } from "@/state/query/utils";
import { sessionsKey } from "@/state/session/constants";

export function useLeaveQueue(session: Session): LeaveQueue {
  const router = useRouter();
  const client = useQueryClient();
  const [going, startGoing] = useTransition();
  const end = useMutation({
    mutationFn: endSession,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: sessionsKey, refetchType: "none" });
      startGoing(() => router.push("/"));
    },
  });

  return {
    leaving: end.isPending || going,
    failure: end.error && !isSignedOutError(end.error) ? end.error.message : null,
    leave: () => end.mutate(session),
  };
}
