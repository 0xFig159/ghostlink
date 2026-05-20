import { streamSSE } from "hono/streaming";
import { eventBus } from "./event-bus";

export function streamEvents(c: { req: { raw: Request } }) {
  return streamSSE(c as never, async (stream) => {
    const unsubscribe = eventBus.subscribe(async (event) => {
      await stream.writeSSE({
        event: event.eventType,
        data: JSON.stringify(event),
        id: event.id
      });
    });

    const ping = setInterval(() => {
      void stream.writeSSE({ event: "ping", data: JSON.stringify({ at: new Date().toISOString() }) });
    }, 5000);

    stream.onAbort(() => {
      clearInterval(ping);
      unsubscribe();
    });

    while (!stream.aborted) {
      await stream.sleep(1000);
    }
  });
}
