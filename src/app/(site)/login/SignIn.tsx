"use client";

import { AuthMethod } from "@kubernetes-learning-platform/contracts";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Notice } from "@/components/notice/Notice";
import { useKnownAccount } from "@/state/account/hooks/useKnownAccount";
import { noMethods, providers, refusals } from "./constants";
import { NameForm } from "./NameForm";
import { ProviderButtons } from "./ProviderButtons";
import { signInMethodsQuery } from "./queries";
import { safeNext } from "./utils";

export function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const refusal = refusals.get(params.get("error"));
  const signedIn = useKnownAccount() !== null;
  const { data: methods } = useSuspenseQuery(signInMethodsQuery);

  useEffect(() => {
    if (signedIn) {
      router.replace(next);
    }
  }, [signedIn, next, router]);

  const offered = providers.filter(({ method }) => methods.includes(method));
  const byName = methods.includes(AuthMethod.NAME);
  return (
    <Stack spacing={2}>
      {refusal && (
        <Notice severity="error" detail={refusal.detail}>
          <Typography>{refusal.message}</Typography>
        </Notice>
      )}
      {offered.length > 0 && <ProviderButtons providers={offered} next={next} />}
      {byName && <NameForm primary={offered.length === 0} signedIn={signedIn} />}
      {offered.length === 0 && !byName && <Notice severity="error">{noMethods}</Notice>}
    </Stack>
  );
}
