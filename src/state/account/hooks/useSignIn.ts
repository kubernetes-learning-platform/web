import { LoginRequestSchema, UserSchema } from "@kubernetes-learning-platform/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { request } from "@/lib/api/request";
import { body } from "@/lib/api/utils";
import { accountKey } from "@/state/account/constants";
import { sessionsKey } from "@/state/session/constants";

export function useSignIn() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (displayName: string) =>
      request("POST", "/auth/login", UserSchema, {
        body: body(LoginRequestSchema, { displayName }),
      }),
    onSuccess: (user) => {
      client.removeQueries({ queryKey: sessionsKey });
      client.setQueryData(accountKey, user);
    },
  });
}
