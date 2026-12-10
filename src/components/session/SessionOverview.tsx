"use client";

import { type Session, SessionSchema } from "@kubernetes-learning-platform/contracts";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { RequireSignIn } from "@/components/account/RequireSignIn";
import { Loading } from "@/components/Loading";
import { type ApiError, callApi } from "@/lib/api/callApi";
import { phaseColor, phaseLabel } from "@/lib/sessionPhase";
import { useAccountStore } from "@/state/accountStore";

export function SessionOverview() {
  return <RequireSignIn>{() => <Overview />}</RequireSignIn>;
}

function Overview() {
  const { id } = useParams<{ id: string }>();
  const signedOut = useAccountStore((store) => store.signedOut);
  const [session, setSession] = useState<Session | ApiError | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    callApi("GET", `/sessions/${encodeURIComponent(id)}`, SessionSchema, {
      signal: controller.signal,
    })
      .then((result) => {
        if (result.ok) {
          setSession(result.value);
        } else if (result.status === 401) {
          signedOut();
        } else {
          setSession(result.error);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [id, signedOut]);

  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Lab
      </Typography>
      {session === null && <Loading />}
      {session?.$typeName === "kubernetes_learning.v1.Error" && (
        <Alert severity="error">{session.message}</Alert>
      )}
      {session?.$typeName === "kubernetes_learning.v1.Session" && (
        <Stack spacing={2} sx={{ alignItems: "flex-start" }}>
          <Chip label={phaseLabel(session.phase)} color={phaseColor(session.phase)} />
          <Typography color="text.secondary">The live lab view isn't built yet.</Typography>
        </Stack>
      )}
      <Button component={NextLink} href="/" sx={{ mt: 3 }}>
        Back to home
      </Button>
    </Container>
  );
}
