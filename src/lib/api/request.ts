import type { DescMessage, MessageShape } from "@bufbuild/protobuf";
import { ApiRequestError } from "./ApiRequestError";
import { callApi } from "./callApi";
import type { CallOptions, Method } from "./types";

export async function request<Res extends DescMessage>(
  method: Method,
  path: string,
  response: Res,
  options?: CallOptions,
): Promise<MessageShape<Res>> {
  const result = await callApi(method, path, response, options);
  if (!result.ok) {
    throw new ApiRequestError(result);
  }

  return result.value;
}
