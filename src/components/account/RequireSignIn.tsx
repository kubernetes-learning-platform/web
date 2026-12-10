"use client";

import type { User } from "@kubernetes-learning-platform/contracts";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { Loading } from "@/components/Loading";
import { useAccountStore } from "@/state/accountStore";

export function RequireSignIn({ children }: { children: (user: User) => ReactNode }) {
  const account = useAccountStore((store) => store.account);
  const check = useAccountStore((store) => store.check);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    void check();
  }, [check]);

  useEffect(() => {
    if (account.status === "signedOut") {
      router.replace(loginPath(pathname));
    }
  }, [account.status, pathname, router]);

  if (account.status === "signedIn") {
    return children(account.user);
  }

  if (account.status === "failed") {
    return (
      <Container component="main" maxWidth="sm" sx={{ py: 4 }}>
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void check()}>
              Retry
            </Button>
          }
        >
          {account.error.message}
        </Alert>
      </Container>
    );
  }

  return <Loading />;
}

export function loginPath(next: string): string {
  return next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`;
}
