import type { DescMessage, MessageInitShape } from "@bufbuild/protobuf";
import type { Error as ApiError, ErrorSchema } from "@kubernetes-learning-platform/contracts";

export type { ApiError };

export type ApiErrorInit = MessageInitShape<typeof ErrorSchema>;

export type ApiFailure = { ok: false; status: number; error: ApiError };

export type ApiResult<T> = { ok: true; status: number; value: T } | ApiFailure;

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestBody<Desc extends DescMessage = DescMessage> = {
  schema: Desc;
  value: MessageInitShape<Desc>;
};

export type CallOptions = {
  body?: RequestBody;
  signal?: AbortSignal;
};
