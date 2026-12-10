"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { useAccountStore } from "@/state/accountStore";

const maxNameLength = 40;

export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const account = useAccountStore((store) => store.account);
  const check = useAccountStore((store) => store.check);
  const signIn = useAccountStore((store) => store.signIn);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void check();
  }, [check]);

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
    <Container component="main" maxWidth="xs" sx={{ py: 6 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Sign in
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Enter a name. The name is your account, so use the same one next time.
      </Typography>
      <Box
        component="form"
        onSubmit={submit}
        noValidate
        sx={{ display: "flex", flexDirection: "column", gap: 2 }}
      >
        <TextField
          label="Name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          fullWidth
          disabled={pending}
          error={error !== null}
          helperText={error ?? " "}
          slotProps={{ htmlInput: { maxLength: maxNameLength } }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          loading={pending}
          disabled={name.trim() === ""}
        >
          Sign in
        </Button>
      </Box>
    </Container>
  );
}

function safeNext(value: string | null): string {
  if (!value?.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/";
  }

  return value;
}
