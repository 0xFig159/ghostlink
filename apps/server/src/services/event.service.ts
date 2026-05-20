import { desc } from "drizzle-orm";
import type { EventType, RelationshipEvent } from "@ghostlink/shared";
import { db } from "../db/client";
import { relationshipEvents } from "../db/schema";
import { eventBus } from "../realtime/event-bus";
import { id, now } from "./hash";

function toEvent(row: typeof relationshipEvents.$inferSelect): RelationshipEvent {
  return {
    id: row.id,
    relationshipId: row.relationshipId ?? null,
    groupId: row.groupId ?? null,
    eventType: row.eventType as EventType,
    payload: JSON.parse(row.payloadJson),
    createdAt: row.createdAt ?? now()
  };
}

export async function recordEvent(input: {
  eventType: EventType;
  relationshipId?: string | null;
  groupId?: string | null;
  payload?: Record<string, unknown>;
}) {
  const event = {
    id: id("evt"),
    relationshipId: input.relationshipId ?? null,
    groupId: input.groupId ?? null,
    eventType: input.eventType,
    payloadJson: JSON.stringify(input.payload ?? {}),
    createdAt: now()
  };
  db.insert(relationshipEvents).values(event).run();
  const mapped = toEvent(event);
  eventBus.publish(mapped);
  return mapped;
}

export function listEvents(limit = 25) {
  return db.select().from(relationshipEvents).orderBy(desc(relationshipEvents.createdAt)).limit(limit).all().map(toEvent);
}
