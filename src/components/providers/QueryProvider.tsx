"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { getQueryClient } from "@/state/query/queryClient";
import type { QueryProviderProps } from "./types";

export function QueryProvider({ children }: QueryProviderProps) {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}
