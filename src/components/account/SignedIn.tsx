"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/page/Loading";
import { loginPath } from "@/lib/account/utils";
import { useAccount } from "@/state/account/hooks/useAccount";
import type { SignedInProps } from "./types";

export function SignedIn({ children }: SignedInProps) {
  const signedIn = useAccount() !== null;
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!signedIn) {
      router.replace(loginPath(pathname));
    }
  }, [signedIn, pathname, router]);

  return signedIn ? children : <Loading />;
}
