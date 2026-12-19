import { type MouseEvent, useEffect, useState } from "react";
import type { LeavingPage, ProviderId } from "@/app/(site)/login/types";
import { opensHere } from "@/app/(site)/login/utils";

export function useLeavingPage(): LeavingPage {
  const [leaving, setLeaving] = useState<ProviderId | null>(null);

  useEffect(() => {
    const comeBack = () => setLeaving(null);
    window.addEventListener("pageshow", comeBack);
    return () => window.removeEventListener("pageshow", comeBack);
  }, []);

  return {
    leaving,
    leave: (event: MouseEvent, id: ProviderId) => {
      if (opensHere(event)) {
        setLeaving(id);
      }
    },
  };
}
