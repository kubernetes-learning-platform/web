import {
  CreateSessionRequestSchema,
  ErrorCode,
  ListSessionsResponseSchema,
  type Session,
  SessionSchema,
} from "@kubernetes-learning-platform/contracts";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { sessionEndedNotice } from "@/app/(home)/constants";
import type {
  ActiveSession,
  ActiveSessionState,
  HomeNotice,
  PendingAction,
} from "@/app/(home)/types";
import { callApi } from "@/lib/api/callApi";
import { body } from "@/lib/api/utils";
import { isActive } from "@/lib/session/utils";
import { useAccountStore } from "@/state/account/accountStore";

export function useActiveSession(): ActiveSession {
  const router = useRouter();
  const signedOut = useAccountStore((store) => store.signedOut);
  const [state, setState] = useState<ActiveSessionState>({ status: "loading" });
  const [notice, setNotice] = useState<HomeNotice | null>(null);
  const [pending, setPending] = useState<PendingAction>(null);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      const result = await callApi("GET", "/sessions", ListSessionsResponseSchema, { signal });
      if (result.ok) {
        setState({ status: "ready", active: result.value.sessions.find(isActive) ?? null });
      } else if (result.status === 401) {
        signedOut();
      } else {
        setState({ status: "failed", error: result.error });
      }
    },
    [signedOut],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).catch(() => {});
    return () => controller.abort();
  }, [load]);

  async function start() {
    setPending("start");
    setNotice(null);
    const result = await callApi("POST", "/sessions", SessionSchema, {
      body: body(CreateSessionRequestSchema, {}),
    });
    if (result.ok) {
      router.push(`/session/${result.value.id}`);
      return;
    }

    setPending(null);
    if (result.status === 401) {
      signedOut();
    } else if (result.error.code === ErrorCode.CONFLICT) {
      setNotice({ severity: "info", text: result.error.message });
      await load();
    } else {
      setNotice({ severity: "error", text: result.error.message });
    }
  }

  async function end(session: Session) {
    setPending("end");
    setNotice(null);
    const result = await callApi("DELETE", `/sessions/${session.id}`, SessionSchema);
    setPending(null);
    if (result.ok) {
      setNotice(sessionEndedNotice);
    } else if (result.status === 401) {
      signedOut();
      return;
    } else if (result.error.code !== ErrorCode.NOT_FOUND) {
      setNotice({ severity: "error", text: result.error.message });
      return;
    }

    await load();
  }

  return {
    state,
    pending,
    notice,
    dismissNotice: () => setNotice(null),
    reload: () => load(),
    start,
    end,
  };
}
