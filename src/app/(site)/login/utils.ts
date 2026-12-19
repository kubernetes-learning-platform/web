import type { MouseEvent } from "react";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { signInFailed, siteOrigin } from "./constants";
import type { ProviderId } from "./types";

export function safeNext(value: string | null): string {
  if (!value?.startsWith("/")) {
    return "/";
  }

  const url = resolve(value);
  const path = url && `${url.pathname}${url.search}${url.hash}`;
  return path && !path.startsWith("//") ? path : "/";
}

export function providerPath(id: ProviderId, next: string): string {
  return `/api/auth/login/${id}?${new URLSearchParams({ next })}`;
}

export function opensHere({ metaKey, ctrlKey, shiftKey, altKey }: MouseEvent): boolean {
  return !(metaKey || ctrlKey || shiftKey || altKey);
}

export function refusalText(refusal: unknown): string {
  return refusal instanceof ApiRequestError ? refusal.message : signInFailed;
}

function resolve(path: string): URL | null {
  try {
    const url = new URL(path, siteOrigin);
    return url.origin === siteOrigin ? url : null;
  } catch {
    return null;
  }
}
