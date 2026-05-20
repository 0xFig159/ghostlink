import type { HiddenGroup } from "@ghostlink/shared";
import { EyeOff, Users } from "lucide-react";

export function HiddenGroupCard({ group }: { group: HiddenGroup }) {
  return (
    <div className="rounded-ui border border-line bg-panel2 p-4">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-text"><EyeOff size={16} className="text-mint" /> {group.displayName}</div>
          <div className="mt-2 font-mono text-xs text-muted">{group.groupNameHash}</div>
        </div>
        <div className="flex items-center gap-1 rounded-ui bg-shell px-2 py-1 text-xs text-cyan"><Users size={13} /> {group.memberCount}</div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-muted">
        <span>{group.visibility}</span>
        <span className="font-mono">{group.suiObjectId?.slice(0, 12)}</span>
      </div>
    </div>
  );
}
