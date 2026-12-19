"use client";

import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useRouter } from "next/navigation";
import { WaitingButton } from "@/components/button/WaitingButton";
import { signInPath } from "@/lib/account/constants";
import { useKnownAccount } from "@/state/account/hooks/useKnownAccount";
import { useSignOut } from "@/state/account/hooks/useSignOut";
import { snackbarDurationMs } from "./constants";

export function AccountMenu() {
  const account = useKnownAccount();
  const signOut = useSignOut();
  const router = useRouter();

  if (!account) {
    return null;
  }

  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: "center", minWidth: 0 }}>
      <Typography variant="body2" color="textSecondary" noWrap sx={{ maxWidth: 240 }}>
        {account.displayName}
      </Typography>
      <WaitingButton
        size="small"
        waiting={signOut.isPending}
        onClick={() => signOut.mutate(undefined, { onSuccess: () => router.push(signInPath) })}
      >
        Sign out
      </WaitingButton>
      <Snackbar
        open={signOut.isError}
        message={signOut.error?.message}
        autoHideDuration={snackbarDurationMs}
        onClose={() => signOut.reset()}
      />
    </Stack>
  );
}
