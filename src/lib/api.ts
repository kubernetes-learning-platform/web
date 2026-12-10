import {
  create,
  type DescMessage,
  fromJson,
  type MessageInitShape,
  type MessageShape,
  toJson,
} from "@bufbuild/protobuf";
import {
  type Error as ApiError,
  ErrorCode,
  ErrorSchema,
} from "@kubernetes-learning-platform/contracts";

// The REST client for api. Every call goes to same-origin /api, so the browser sends the sign-in cookie. Only the
// browser calls it: pages that talk to api are client components, and the Next server never calls api.
// Bodies are proto3 JSON, read and written by protobuf-es as the contracts types.

export type { ApiError };

// A failed call returns api's Error body, or one made up from the status when there is none, such as when the
// proxy answers because api is down. Status 0 means api couldn't be reached at all.
export type ApiResult<T> =
  | { ok: true; status: number; value: T }
  | { ok: false; status: number; error: ApiError };

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestBody<Desc extends DescMessage = DescMessage> = {
  schema: Desc;
  value: MessageInitShape<Desc>;
};

export type CallOptions = {
  body?: RequestBody;
  signal?: AbortSignal;
};

// Pairs a message's schema with its fields, as a request body: body(LoginRequestSchema, { displayName }).
export function body<Desc extends DescMessage>(
  schema: Desc,
  value: MessageInitShape<Desc>,
): RequestBody<Desc> {
  return { schema, value };
}

// Calls api at /api + path and reads the reply as the response message:
// callApi("GET", "/auth/me", UserSchema). Pass null as the response for a reply with no body, such as 204.
// Aborting through the signal rejects, as fetch does; every other failure is returned, not thrown.
export function callApi<Res extends DescMessage>(
  method: Method,
  path: string,
  response: Res,
  options?: CallOptions,
): Promise<ApiResult<MessageShape<Res>>>;
export function callApi(
  method: Method,
  path: string,
  response: null,
  options?: CallOptions,
): Promise<ApiResult<null>>;
export async function callApi(
  method: Method,
  path: string,
  response: DescMessage | null,
  options: CallOptions = {},
): Promise<ApiResult<unknown>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  let payload: string | undefined;
  if (options.body) {
    const { schema, value } = options.body;
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(toJson(schema, create(schema, value)));
  }

  let reply: Response;
  try {
    reply = await fetch(`/api${path}`, {
      method,
      headers,
      body: payload,
      credentials: "same-origin",
      cache: "no-store",
      signal: options.signal,
    });
  } catch (cause) {
    if (options.signal?.aborted) {
      throw cause;
    }

    return failure(0, {
      code: ErrorCode.UNAVAILABLE,
      message: "Can't reach the server. Check your connection and try again.",
      retryable: true,
    });
  }

  if (!reply.ok) {
    return { ok: false, status: reply.status, error: await readError(reply) };
  }

  if (response === null) {
    return { ok: true, status: reply.status, value: null };
  }

  try {
    const value = fromJson(response, await reply.json(), { ignoreUnknownFields: true });
    return { ok: true, status: reply.status, value };
  } catch (cause) {
    if (options.signal?.aborted) {
      throw cause;
    }

    return failure(reply.status, {
      code: ErrorCode.INTERNAL,
      message: "The server's reply couldn't be read.",
      retryable: false,
    });
  }
}

function failure(status: number, error: MessageInitShape<typeof ErrorSchema>): ApiResult<never> {
  return { ok: false, status, error: create(ErrorSchema, error) };
}

async function readError(reply: Response): Promise<ApiError> {
  try {
    return fromJson(ErrorSchema, await reply.json(), { ignoreUnknownFields: true });
  } catch {
    return create(ErrorSchema, errorFor(reply.status));
  }
}

// The same codes and wording api uses for these statuses.
function errorFor(status: number): MessageInitShape<typeof ErrorSchema> {
  switch (status) {
    case 401:
      return { code: ErrorCode.FORBIDDEN, message: "Sign in first." };
    case 403:
      return { code: ErrorCode.FORBIDDEN, message: "That isn't allowed." };
    case 404:
      return { code: ErrorCode.NOT_FOUND, message: "Not found." };
    case 409:
      return { code: ErrorCode.CONFLICT, message: "The request clashes with the current state." };
    case 502:
    case 503:
    case 504:
      return {
        code: ErrorCode.UNAVAILABLE,
        message: "The service is unavailable. Try again later.",
        retryable: true,
      };
    default:
      return status >= 500
        ? { code: ErrorCode.INTERNAL, message: "Something went wrong on the server." }
        : { code: ErrorCode.INVALID_ARGUMENT, message: "The request is invalid." };
  }
}
