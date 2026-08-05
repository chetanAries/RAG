import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { checkHealth, runIngest, runQuery } from "./client";
import { queryKeys } from "./queryClient";

export function useHealthQuery() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: checkHealth,
    refetchInterval: 30_000,
  });
}

export function useIngestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: runIngest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.health });
    },
  });
}

export function useAskMutation() {
  return useMutation({
    mutationFn: (query: string) => runQuery(query),
  });
}
