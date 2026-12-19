import type { DefaultOptions } from "@tanstack/react-query";
import { shouldRetry } from "./utils";

export const defaultOptions: DefaultOptions = {
  queries: {
    staleTime: 5000,
    networkMode: "always",
    retry: shouldRetry,
    structuralSharing: false,
  },
  mutations: { networkMode: "always" },
};
