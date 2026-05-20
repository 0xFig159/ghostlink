import type { GroupMember } from "@ghostlink/shared";

export function HiddenGroupMembers({ members }: { members: GroupMember[] }) {
  return (
    <div className="space-y-2">
      {members.map((member) => (
        <div key={member.id} className="flex items-center justify-between rounded-ui border border-line bg-shell px-3 py-2 text-xs">
          <span className="font-mono text-text">{member.memberAddress.slice(0, 14)}</span>
          <span className="capitalize text-muted">{member.role}</span>
        </div>
      ))}
    </div>
  );
}
