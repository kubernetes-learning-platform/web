"use client";

import Button from "@mui/material/Button";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Notice } from "@/components/notice/Notice";
import { Loading } from "@/components/page/Loading";
import { useAccountStore } from "@/state/account/accountStore";
import { useAccount } from "./hooks/useAccount";
import type { RequireSignInProps } from "./types";
import { loginPath } from "./utils";

export function RequireSignIn({ children }: RequireSignInProps) {
  const account = useAccount();
  const check = useAccountStore((store) => store.check);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (account.status === "signedOut") {
      router.replace(loginPath(pathname));
    }
  }, [account.status, pathname, router]);

  if (account.status === "signedIn") {
    return children;
  }

  if (account.status === "failed") {
    return (
      <Notice
        severity="error"
        action={
          <Button size="small" onClick={() => void check()}>
            Try again
          </Button>
        }
      >
        {account.error.message}
      </Notice>
    );
  }

  return <Loading />;
}
