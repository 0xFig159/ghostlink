import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["snapshot"] })
  });
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, memberAddress, role, witnessSecret }: { id: string; memberAddress: string; role: string; witnessSecret?: string }) => api.inviteMember(id, { memberAddress, role, witnessSecret }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["snapshot"] })
  });
}
