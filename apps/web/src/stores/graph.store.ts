import { create } from "zustand";

interface GraphState {
  selectedNodeId: string | null;
  privacyMode: "private" | "proof";
  setSelectedNodeId: (id: string | null) => void;
  setPrivacyMode: (mode: "private" | "proof") => void;
}

export const useGraphStore = create<GraphState>((set) => ({
  selectedNodeId: null,
  privacyMode: "private",
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setPrivacyMode: (privacyMode) => set({ privacyMode })
}));
