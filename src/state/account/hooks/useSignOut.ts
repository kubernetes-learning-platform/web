import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiRequestError } from "@/lib/api/ApiRequestError";
import { callApi } from "@/lib/api/callApi";
import { markSignedOut } from "@/state/account/utils";

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const result = await callApi("POST", "/auth/logout", null);
      if (!result.ok && result.status !== 401) {
        throw new ApiRequestError(result);
      }
    },
    onSuccess: () => markSignedOut(client),
  });
}
