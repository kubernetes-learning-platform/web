"use client";

import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Link from "@mui/material/Link";
import Snackbar from "@mui/material/Snackbar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountStore } from "@/state/accountStore";

export function AppHeader() {
  const account = useAccountStore((store) => store.account);
  const check = useAccountStore((store) => store.check);
  const signOut = useAccountStore((store) => store.signOut);
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void check();
  }, [check]);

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

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ gap: 2 }}>
        <Link component={NextLink} href="/" color="inherit" underline="none" variant="h6">
          kubernetes-learning
        </Link>
        {account.status === "signedIn" && (
          <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 2 }}>
            <Typography component="span" noWrap sx={{ maxWidth: 240 }}>
              {account.user.displayName}
            </Typography>
            <Button color="inherit" variant="outlined" loading={pending} onClick={onSignOut}>
              Sign out
            </Button>
          </Box>
        )}
      </Toolbar>
      <Snackbar
        open={error !== null}
        message={error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
      />
    </AppBar>
  );
}
