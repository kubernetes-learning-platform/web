import {
  create,
  type DescMessage,
  fromJson,
  type MessageInitShape,
  toJson,
} from "@bufbuild/protobuf";
import { ErrorSchema } from "@kubernetes-learning-platform/contracts";
import { errorsByStatus, requestError, serverError } from "./constants";
import type { ApiError, ApiErrorInit, ApiFailure, CallOptions, Method, RequestBody } from "./types";

export function body<Desc extends DescMessage>(
  schema: Desc,
  value: MessageInitShape<Desc>,
): RequestBody<Desc> {
  return { schema, value };
}

export function requestInit(method: Method, { body, signal }: CallOptions): RequestInit {
  const base: RequestInit = { method, credentials: "same-origin", cache: "no-store", signal };
  if (!body) {
    return { ...base, headers: { Accept: "application/json" } };
  }

  return {
    ...base,
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(toJson(body.schema, create(body.schema, body.value))),
  };
}

export function failure(status: number, error: ApiErrorInit): ApiFailure {
  return { ok: false, status, error: create(ErrorSchema, error) };
}

export async function readError(reply: Response): Promise<ApiError> {
  try {
    return fromJson(ErrorSchema, await reply.json(), { ignoreUnknownFields: true });
  } catch {
    return create(ErrorSchema, errorFor(reply.status));
  }
}

function errorFor(status: number): ApiErrorInit {
  return errorsByStatus.get(status) ?? (status >= 500 ? serverError : requestError);
}
