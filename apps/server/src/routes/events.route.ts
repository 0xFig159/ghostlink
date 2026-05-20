import { Hono } from "hono";
import { listEvents } from "../services/event.service";
import { streamEvents } from "../realtime/sse";

export const eventsRoute = new Hono()
  .get("/", (c) => c.json({ events: listEvents() }))
  .get("/stream", (c) => streamEvents(c));
