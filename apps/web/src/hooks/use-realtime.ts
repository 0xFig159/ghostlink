import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { RelationshipEvent } from "@ghostlink/shared";
import { api } from "../lib/api";
import { useRealtimeStore } from "../stores/realtime.store";

export function useRealtime() {
  const queryClient = useQueryClient();
  const { setConnected, push } = useRealtimeStore();

  useEffect(() => {
    const source = new EventSource(api.streamUrl);
    source.onopen = () => setConnected(true);
    source.onerror = () => setConnected(false);
    const handle = (message: MessageEvent) => {
      const event = JSON.parse(message.data) as RelationshipEvent;
      push(event);
      void queryClient.invalidateQueries({ queryKey: ["snapshot"] });
    };
    for (const type of ["RelationshipCreated", "GroupCreated", "CapabilityGranted", "ProofGenerated", "InvitationAccepted", "AccessUnlocked"]) {
      source.addEventListener(type, handle);
    }
    return () => {
      source.close();
      setConnected(false);
    };
  }, [push, queryClient, setConnected]);
}
