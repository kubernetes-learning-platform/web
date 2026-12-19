import { AuthMethodsSchema } from "@kubernetes-learning-platform/contracts";
import { useCallback, useEffect, useState } from "react";
import type { SignInMethods, SignInMethodsState } from "@/app/login/types";
import { callApi } from "@/lib/api/callApi";

export function useSignInMethods(): SignInMethods {
  const [state, setState] = useState<SignInMethodsState>({ status: "loading" });
  const [reloading, setReloading] = useState(false);

  const load = useCallback(async (signal?: AbortSignal) => {
    const result = await callApi("GET", "/auth/methods", AuthMethodsSchema, { signal });
    setState(
      result.ok
        ? { status: "ready", methods: result.value.methods }
        : { status: "failed", error: result.error },
    );
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).catch(() => {});
    return () => controller.abort();
  }, [load]);

  async function reload() {
    setReloading(true);
    await load();
    setReloading(false);
  }

  return { state, reloading, reload };
}
