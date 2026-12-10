import { SessionSchema } from "@kubernetes-learning-platform/contracts";
import { useEffect, useState } from "react";
import { callApi } from "@/lib/api/callApi";
import { isWaiting } from "@/lib/session/utils";
import { useAccountStore } from "@/state/account/accountStore";
import { refreshMs } from "./constants";
import type { SessionState } from "./types";

export function useSession(id: string): SessionState {
  const signedOut = useAccountStore((store) => store.signedOut);
  const [state, setState] = useState<SessionState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function load() {
      const path = `/sessions/${encodeURIComponent(id)}`;
      const result = await callApi("GET", path, SessionSchema, { signal });
      if (result.ok) {
        setState({ status: "ready", session: result.value });
        if (isWaiting(result.value)) {
          timer = setTimeout(refresh, refreshMs);
        }
      } else if (result.status === 401) {
        signedOut();
      } else {
        setState({ status: "failed", error: result.error });
      }
    }

    function refresh() {
      load().catch(() => {});
    }

    refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [id, signedOut]);

  return state;
}
