"use client";

import { AuthMethod } from "@kubernetes-learning-platform/contracts";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useAccount } from "@/components/account/hooks/useAccount";
import { WaitingButton } from "@/components/button/WaitingButton";
import { Notice } from "@/components/notice/Notice";
import { Loading } from "@/components/page/Loading";
import { noMethods, providers, refusals } from "./constants";
import { useSignInMethods } from "./hooks/useSignInMethods";
import { NameForm } from "./NameForm";
import { ProviderButtons } from "./ProviderButtons";
import { safeNext } from "./utils";

export function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const refusal = refusals.get(params.get("error"));
  const account = useAccount();
  const { state, reloading, reload } = useSignInMethods();

  useEffect(() => {
    if (account.status === "signedIn") {
      router.replace(next);
    }
  }, [account.status, next, router]);

  if (state.status === "loading") {
    return <Loading />;
  }

  if (state.status === "failed") {
    return (
      <Notice
        severity="error"
        action={
          <WaitingButton size="small" waiting={reloading} onClick={() => void reload()}>
            Try again
          </WaitingButton>
        }
      >
        {state.error.message}
      </Notice>
    );
  }

  const offered = providers.filter(({ method }) => state.methods.includes(method));
  const byName = state.methods.includes(AuthMethod.NAME);
  return (
    <Stack spacing={2}>
      {refusal && (
        <Notice severity="error" detail={refusal.detail}>
          <Typography>{refusal.message}</Typography>
        </Notice>
      )}
      {offered.length > 0 && <ProviderButtons providers={offered} next={next} />}
      {byName && <NameForm primary={offered.length === 0} />}
      {offered.length === 0 && !byName && <Notice severity="error">{noMethods}</Notice>}
    </Stack>
  );
}
