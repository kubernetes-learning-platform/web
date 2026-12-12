"use client";

import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import OutlinedInput from "@mui/material/OutlinedInput";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { useAccount } from "@/components/account/hooks/useAccount";
import { useAccountStore } from "@/state/account/accountStore";
import { maxNameLength, nameHint, nameHintId, nameInputId } from "./constants";
import { safeNext } from "./utils";

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const account = useAccount();
  const signIn = useAccountStore((store) => store.signIn);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (account.status === "signedIn") {
      router.replace(next);
    }
  }, [account.status, next, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const refusal = await signIn(name);
    if (refusal) {
      setError(refusal.message);
      setPending(false);
    }
  }

  return (
    <Stack component="form" onSubmit={submit} noValidate spacing={2}>
      <FormControl fullWidth error={error !== null} disabled={pending} sx={{ gap: 1.25 }}>
        <Typography
          component="label"
          htmlFor={nameInputId}
          variant="body2"
          color="textSecondary"
          sx={{ fontWeight: 500 }}
        >
          Name
        </Typography>
        <OutlinedInput
          id={nameInputId}
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-describedby={nameHintId}
          slotProps={{ input: { maxLength: maxNameLength } }}
        />
        <FormHelperText id={nameHintId}>{error ?? nameHint}</FormHelperText>
      </FormControl>
      <Button type="submit" variant="contained" size="large" loading={pending}>
        Sign in
      </Button>
    </Stack>
  );
}
