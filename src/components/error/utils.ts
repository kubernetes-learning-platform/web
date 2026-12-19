import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { pageFailedText } from "./constants";

export function errorText(error: unknown): string {
  return error instanceof ApiRequestError ? error.message : pageFailedText;
}
