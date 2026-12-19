import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { ActiveSession } from "@/app/(site)/(signed-in)/(home)/types";
import {
  endSession,
  homeNotice,
  isConflict,
  startBlankCluster,
} from "@/app/(site)/(signed-in)/(home)/utils";
import { isActive } from "@/lib/session/utils";
import { sessionsKey } from "@/state/session/constants";
import { sessionsQuery } from "@/state/session/queries";

export function useActiveSession(): ActiveSession {
  const router = useRouter();
  const client = useQueryClient();
  const [leaving, startLeaving] = useTransition();
  const { data: sessions } = useSuspenseQuery(sessionsQuery);

  const end = useMutation({
    mutationFn: endSession,
    onSuccess: () => client.invalidateQueries({ queryKey: sessionsKey }),
  });
  const start = useMutation({
    mutationFn: startBlankCluster,
    onSuccess: (session) => {
      void client.invalidateQueries({ queryKey: sessionsKey, refetchType: "none" });
      startLeaving(() => router.push(`/session/${session.id}`));
    },
    onError: (error) =>
      isConflict(error) ? client.invalidateQueries({ queryKey: sessionsKey }) : undefined,
  });

  return {
    active: sessions.find(isActive) ?? null,
    starting: start.isPending || leaving,
    ending: end.isPending,
    notice: homeNotice(start.error ?? end.error, end.data),
    dismissNotice: () => {
      start.reset();
      end.reset();
    },
    start: () => {
      end.reset();
      start.mutate();
    },
    end: (session, onDone) => {
      start.reset();
      end.mutate(session, { onSettled: onDone });
    },
  };
}
