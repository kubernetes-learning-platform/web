"use client";

import { timestampDate } from "@bufbuild/protobuf/wkt";
import {
  CreateSessionRequestSchema,
  ErrorCode,
  ListSessionsResponseSchema,
  type Session,
  SessionSchema,
  type User,
} from "@kubernetes-learning-platform/contracts";
import Alert, { type AlertColor } from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { RequireSignIn } from "@/components/account/RequireSignIn";
import { Loading } from "@/components/Loading";
import { type ApiError, body, callApi } from "@/lib/api/callApi";
import { isActive, phaseColor, phaseLabel } from "@/lib/sessionPhase";
import { useAccountStore } from "@/state/accountStore";

export function HomeScreen() {
  return <RequireSignIn>{(user) => <Home user={user} />}</RequireSignIn>;
}

type Sessions =
  | { status: "loading" }
  | { status: "ready"; active: Session | null }
  | { status: "failed"; error: ApiError };

type Notice = { severity: AlertColor; text: string };

function Home({ user }: { user: User }) {
  const router = useRouter();
  const signedOut = useAccountStore((store) => store.signedOut);
  const [sessions, setSessions] = useState<Sessions>({ status: "loading" });
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState<"start" | "end" | null>(null);
  const [confirmingEnd, setConfirmingEnd] = useState(false);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      const result = await callApi("GET", "/sessions", ListSessionsResponseSchema, { signal });
      if (result.ok) {
        const active = result.value.sessions.find((session) => isActive(session.phase)) ?? null;
        setSessions({ status: "ready", active });
      } else if (result.status === 401) {
        signedOut();
      } else {
        setSessions({ status: "failed", error: result.error });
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
    setBusy("start");
    setNotice(null);
    const result = await callApi("POST", "/sessions", SessionSchema, {
      body: body(CreateSessionRequestSchema, {}),
    });
    if (result.ok) {
      router.push(`/session/${result.value.id}`);
      return;
    }

    setBusy(null);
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
    setBusy("end");
    setNotice(null);
    const result = await callApi("DELETE", `/sessions/${session.id}`, SessionSchema);
    setBusy(null);
    setConfirmingEnd(false);
    if (result.ok) {
      setNotice({ severity: "success", text: "Your session has ended." });
    } else if (result.status === 401) {
      signedOut();
      return;
    } else if (result.error.code !== ErrorCode.NOT_FOUND) {
      setNotice({ severity: "error", text: result.error.message });
      return;
    }

    await load();
  }

  const active = sessions.status === "ready" ? sessions.active : null;

  return (
    <Container component="main" maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Hello, {user.displayName}
      </Typography>
      {notice && (
        <Alert severity={notice.severity} onClose={() => setNotice(null)} sx={{ mb: 2 }}>
          {notice.text}
        </Alert>
      )}
      {sessions.status === "loading" && <Loading />}
      {sessions.status === "failed" && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void load()}>
              Retry
            </Button>
          }
        >
          {sessions.error.message}
        </Alert>
      )}
      {active && (
        <>
          <Card variant="outlined">
            <CardContent>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", mb: 1 }}>
                <Typography variant="h6" component="h2">
                  Your session
                </Typography>
                <Chip
                  label={phaseLabel(active.phase)}
                  color={phaseColor(active.phase)}
                  size="small"
                />
              </Stack>
              <Typography color="text.secondary">{describe(active)}</Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="contained"
                component={NextLink}
                href={`/session/${active.id}`}
                disabled={busy !== null}
              >
                Resume
              </Button>
              <Button color="error" onClick={() => setConfirmingEnd(true)} disabled={busy !== null}>
                End
              </Button>
            </CardActions>
          </Card>
          <EndDialog
            open={confirmingEnd}
            pending={busy === "end"}
            onCancel={() => setConfirmingEnd(false)}
            onEnd={() => end(active)}
          />
        </>
      )}
      {sessions.status === "ready" && !active && (
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              Blank cluster
            </Typography>
            <Typography color="text.secondary">
              A cluster with nothing deployed yet, to explore on your own.
            </Typography>
          </CardContent>
          <CardActions>
            <Button variant="contained" loading={busy === "start"} onClick={start}>
              Start
            </Button>
          </CardActions>
        </Card>
      )}
    </Container>
  );
}

function EndDialog(props: {
  open: boolean;
  pending: boolean;
  onCancel: () => void;
  onEnd: () => void;
}) {
  return (
    <Dialog open={props.open} onClose={props.pending ? undefined : props.onCancel}>
      <DialogTitle>End your session?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Its cluster stops, and you can't resume it afterwards.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={props.onCancel} disabled={props.pending}>
          Cancel
        </Button>
        <Button color="error" variant="contained" loading={props.pending} onClick={props.onEnd}>
          End session
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function describe(session: Session): string {
  const what = session.scenarioId ? `Scenario ${session.scenarioId}` : "Blank cluster";
  if (!session.createdAt) {
    return what;
  }

  const since = timestampDate(session.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${what} · started at ${since}`;
}
