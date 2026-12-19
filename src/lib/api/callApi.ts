import { type DescMessage, fromJson, type MessageShape } from "@bufbuild/protobuf";
import { requestTimeoutMs, unreachableError, unreadableReplyError } from "./constants";
import type { ApiResult, CallOptions, Method } from "./types";
import { failure, readError, requestInit } from "./utils";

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
  const timeout = AbortSignal.timeout(requestTimeoutMs);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  const init = requestInit(method, { ...options, signal });

  let reply: Response;
  try {
    reply = await fetch(`/api${path}`, init);
  } catch (cause) {
    if (options.signal?.aborted) {
      throw cause;
    }

    return failure(0, unreachableError);
  }

  const { status } = reply;
  if (!reply.ok) {
    return { ok: false, status, error: await readError(reply) };
  }

  if (response === null) {
    return { ok: true, status, value: null };
  }

  try {
    const value = fromJson(response, await reply.json(), { ignoreUnknownFields: true });
    return { ok: true, status, value };
  } catch (cause) {
    if (options.signal?.aborted) {
      throw cause;
    }

    return timeout.aborted ? failure(0, unreachableError) : failure(status, unreadableReplyError);
  }
}
