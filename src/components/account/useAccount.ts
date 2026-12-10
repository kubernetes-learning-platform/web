import { useEffect } from "react";
import { useAccountStore } from "@/state/account/accountStore";
import type { Account } from "@/state/account/types";

export function useAccount(): Account {
  const account = useAccountStore((store) => store.account);
  const check = useAccountStore((store) => store.check);

  useEffect(() => {
    void check();
  }, [check]);

  return account;
}
