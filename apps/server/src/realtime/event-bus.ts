import type { RelationshipEvent } from "@ghostlink/shared";

type Listener = (event: RelationshipEvent) => void;

class EventBus {
  private listeners = new Set<Listener>();

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  publish(event: RelationshipEvent) {
    for (const listener of this.listeners) listener(event);
  }
}

export const eventBus = new EventBus();
