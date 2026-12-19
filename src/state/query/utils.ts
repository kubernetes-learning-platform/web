import { ApiRequestError } from "@/lib/api/ApiRequestError";

export function isSignedOutError(error: unknown): boolean {
  return error instanceof ApiRequestError && error.status === 401;
}

export function shouldRetry(failures: number, error: unknown): boolean {
  return failures < 1 && error instanceof ApiRequestError && error.error.retryable;
}
