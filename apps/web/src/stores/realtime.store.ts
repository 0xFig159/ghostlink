import { create } from "zustand";
import type { RelationshipEvent } from "@ghostlink/shared";

interface RealtimeState {
  connected: boolean;
  latest: RelationshipEvent[];
  setConnected: (connected: boolean) => void;
  push: (event: RelationshipEvent) => void;
}

export const useRealtimeStore = create<RealtimeState>((set) => ({
  connected: false,
  latest: [],
  setConnected: (connected) => set({ connected }),
  push: (event) => set((state) => ({ latest: [event, ...state.latest].slice(0, 30) }))
}));
