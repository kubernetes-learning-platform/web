import { useEffect, useState } from "react";
import { clockTickMs } from "@/components/status/constants";

export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), clockTickMs);
    return () => clearInterval(timer);
  }, []);

  return now;
}
