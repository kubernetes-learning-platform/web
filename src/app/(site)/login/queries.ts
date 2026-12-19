import { AuthMethodsSchema } from "@kubernetes-learning-platform/contracts";
import { queryOptions } from "@tanstack/react-query";
import { request } from "@/lib/api/request";

export const signInMethodsQuery = queryOptions({
  queryKey: ["sign-in-methods"],
  queryFn: async ({ signal }) => {
    const reply = await request("GET", "/auth/methods", AuthMethodsSchema, { signal });
    return reply.methods;
  },
});
