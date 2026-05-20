import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useGenerateProof() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.generateProof,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["snapshot"] })
  });
}

export function useVerifyProof() {
  return useMutation({ mutationFn: api.verifyProof });
}
