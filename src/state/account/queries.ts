import { type User, UserSchema } from "@kubernetes-learning-platform/contracts";
import { queryOptions } from "@tanstack/react-query";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { callApi } from "@/lib/api/callApi";
import { accountKey } from "./constants";

export const accountQuery = queryOptions({
  queryKey: accountKey,
  queryFn: async ({ signal }): Promise<User | null> => {
    const me = await callApi("GET", "/auth/me", UserSchema, { signal });
    if (me.ok) {
      return me.value;
    }
    if (me.status === 401) {
      return null;
    }
    throw new ApiRequestError(me);
  },
});
