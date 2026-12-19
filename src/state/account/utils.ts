import type { QueryClient } from "@tanstack/react-query";
import { accountKey } from "./constants";

export function markSignedOut(client: QueryClient): void {
  client.setQueryData(accountKey, null);
}
