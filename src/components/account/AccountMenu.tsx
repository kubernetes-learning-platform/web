"use client";

import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { WaitingButton } from "@/components/button/WaitingButton";
import { useAccountStore } from "@/state/account/accountStore";
import { snackbarDurationMs } from "./constants";
import { useAccount } from "./hooks/useAccount";

export function AccountMenu() {
  const account = useAccount();
  const signOut = useAccountStore((store) => store.signOut);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSignOut() {
    setPending(true);
    const failure = await signOut();
    setPending(false);
    if (failure) {
      setError(failure.message);
      return;
    }

    router.push("/login");
  }

  if (account.status !== "signedIn") {
    return null;
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
      <Typography variant="body2" color="textSecondary" noWrap sx={{ maxWidth: 240 }}>
        {account.user.displayName}
      </Typography>
      <WaitingButton size="small" waiting={pending} onClick={onSignOut}>
        Sign out
      </WaitingButton>
      <Snackbar
        open={error !== null}
        message={error}
        autoHideDuration={snackbarDurationMs}
        onClose={() => setError(null)}
      />
    </Stack>
  );
}
