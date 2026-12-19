import type { MouseEvent } from "react";
import type { ProviderId } from "./types";

export function safeNext(value: string | null): string {
  if (!value?.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/";
  }

  return value;
}

export function providerPath(id: ProviderId, next: string): string {
  return `/api/auth/login/${id}?${new URLSearchParams({ next })}`;
}

export function opensHere({ metaKey, ctrlKey, shiftKey, altKey }: MouseEvent): boolean {
  return !(metaKey || ctrlKey || shiftKey || altKey);
}
