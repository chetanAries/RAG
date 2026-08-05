import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  checkHealth,
  fetchSystemStatus,
  runIngest,
  runQuery,
} from "./client";
import { queryKeys } from "./queryClient";

export function useHealthQuery() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: checkHealth,
    refetchInterval: 30_000,
  });
}

export function useSystemStatusQuery() {
  return useQuery({
    queryKey: queryKeys.status,
    queryFn: fetchSystemStatus,
    refetchInterval: 10_000,
    retry: 1,
  });
}

export function useIngestMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: runIngest,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.health });
      void queryClient.invalidateQueries({ queryKey: queryKeys.status });
    },
  });
}

export function useAskMutation() {
  return useMutation({
    mutationFn: (query: string) => runQuery(query),
  });
}
