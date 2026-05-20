import type { RelationshipEvent } from "@ghostlink/shared";
import { Activity } from "lucide-react";
import { useRealtimeStore } from "../../stores/realtime.store";

export function ActivityFeed({ events }: { events: RelationshipEvent[] }) {
  const latest = useRealtimeStore((state) => state.latest);
  const merged = Array.from(new Map([...latest, ...events].map((event) => [event.id, event])).values()).slice(0, 12);
  return (
    <div className="space-y-2">
      {merged.map((event) => (
        <div key={event.id} className="flex items-center justify-between rounded-ui border border-line bg-panel2 px-3 py-2 text-xs">
          <span className="flex items-center gap-2 text-text"><Activity size={14} className="text-cyan" /> {event.eventType}</span>
          <span className="font-mono text-muted">{new Date(event.createdAt).toLocaleTimeString()}</span>
        </div>
      ))}
    </div>
  );
}
