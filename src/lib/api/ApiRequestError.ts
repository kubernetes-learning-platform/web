import type { ApiError, ApiFailure } from "./types";

export class ApiRequestError extends Error {
  override readonly name = "ApiRequestError";
  readonly status: number;
  readonly error: ApiError;

  constructor({ status, error }: ApiFailure) {
    super(error.message);
    this.status = status;
    this.error = error;
  }
}
