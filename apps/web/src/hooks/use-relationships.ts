import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useSnapshot() {
  return useQuery({ queryKey: ["snapshot"], queryFn: api.snapshot, refetchInterval: 30000 });
}

export function useCreateRelationship() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createRelationship,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["snapshot"] })
  });
}

export function useAcceptRelationship() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accepterAddress }: { id: string; accepterAddress: string }) => api.acceptRelationship(id, accepterAddress),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["snapshot"] })
  });
}
