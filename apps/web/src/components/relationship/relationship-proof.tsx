import type { RelationshipCap } from "@ghostlink/shared";
import { KeyRound } from "lucide-react";

export function CapabilityList({ caps }: { caps: RelationshipCap[] }) {
  return (
    <div className="space-y-2">
      {caps.slice(0, 8).map((cap) => (
        <div key={cap.id} className="flex items-center justify-between rounded-ui border border-line bg-shell px-3 py-2 text-xs">
          <span className="flex items-center gap-2 text-text"><KeyRound size={14} className="text-mint" /> {cap.capabilityType}</span>
          <span className="font-mono text-muted">{cap.ownerAddress.slice(0, 10)}</span>
        </div>
      ))}
    </div>
  );
}
