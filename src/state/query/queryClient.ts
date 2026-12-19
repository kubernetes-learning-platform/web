import { environmentManager, MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { markSignedOut } from "@/state/account/utils";
import { defaultOptions } from "./constants";
import { isSignedOutError } from "./utils";

let browserClient: QueryClient | null = null;

export function makeQueryClient(): QueryClient {
  function onError(error: Error) {
    if (isSignedOutError(error)) {
      markSignedOut(client);
    }
  }

  const client = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions,
  });
  return client;
}

export function getQueryClient(): QueryClient {
  if (environmentManager.isServer()) {
    return makeQueryClient();
  }

  browserClient ??= makeQueryClient();
  return browserClient;
}
