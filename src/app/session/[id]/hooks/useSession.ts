import { SessionSchema } from "@kubernetes-learning-platform/contracts";
import { useEffect, useState } from "react";
import type { SessionState } from "@/app/session/[id]/types";
import { callApi } from "@/lib/api/callApi";
import { useAccountStore } from "@/state/account/accountStore";

export function useSession(id: string): SessionState {
  const signedOut = useAccountStore((store) => store.signedOut);
  const [state, setState] = useState<SessionState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const path = `/sessions/${encodeURIComponent(id)}`;

    callApi("GET", path, SessionSchema, { signal: controller.signal })
      .then((result) => {
        if (result.ok) {
          setState({ status: "ready", session: result.value });
        } else if (result.status === 401) {
          signedOut();
        } else {
          setState({ status: "failed", error: result.error });
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [id, signedOut]);

  return state;
}
