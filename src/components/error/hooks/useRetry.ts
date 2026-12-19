import { useQueryErrorResetBoundary } from "@tanstack/react-query";

export function useRetry(retry: () => void): () => void {
  const { reset } = useQueryErrorResetBoundary();
  return () => {
    reset();
    retry();
  };
}
