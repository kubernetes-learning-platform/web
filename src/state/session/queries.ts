import {
  ListSessionsResponseSchema,
  type Session,
  SessionSchema,
} from "@kubernetes-learning-platform/contracts";
import { queryOptions } from "@tanstack/react-query";
import { request } from "@/lib/api/request";
import { sessionsKey } from "./constants";

export const sessionsQuery = queryOptions({
  queryKey: [...sessionsKey, "list"],
  queryFn: async ({ signal }): Promise<Session[]> => {
    const reply = await request("GET", "/sessions", ListSessionsResponseSchema, { signal });
    return reply.sessions;
  },
});

export function sessionQuery(id: string) {
  return queryOptions({
    queryKey: [...sessionsKey, "one", id],
    queryFn: ({ signal }) =>
      request("GET", `/sessions/${encodeURIComponent(id)}`, SessionSchema, { signal }),
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 0,
  });
}
