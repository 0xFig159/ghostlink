import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { migrate } from "./db/client";
import { groupsRoute } from "./routes/groups.route";
import { proofsRoute } from "./routes/proofs.route";
import { relationshipsRoute } from "./routes/relationships.route";
import { eventsRoute } from "./routes/events.route";
import { listRelationships } from "./services/relationship.service";
import { listAllGroupMembers, listGroups } from "./services/group.service";
import { listProofs } from "./services/proof.service";
import { listCaps } from "./services/capability.service";
import { listEvents } from "./services/event.service";

migrate();

const app = new Hono();

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: (origin) => {
      if (!origin) return "*";
      return /^https?:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) ? origin : "http://localhost:5173";
    },
    credentials: true
  })
);

app.get("/health", (c) => c.json({ ok: true, service: "ghostlink-api" }));
app.get("/api/snapshot", (c) =>
  c.json({
    relationships: listRelationships(),
    caps: listCaps(),
    groups: listGroups(),
    members: listAllGroupMembers(),
    proofs: listProofs(),
    events: listEvents()
  })
);
app.route("/api/relationships", relationshipsRoute);
app.route("/api/groups", groupsRoute);
app.route("/api/proofs", proofsRoute);
app.route("/api/events", eventsRoute);

app.onError((error, c) => {
  console.error(error);
  return c.json({ error: error.message }, 400);
});

const port = Number(process.env.PORT ?? 3000);

const server = Bun.serve({
  port,
  idleTimeout: 255,
  fetch: app.fetch
});

console.log(`GhostLink API listening on ${server.url}`);

export type GhostLinkApp = typeof app;
