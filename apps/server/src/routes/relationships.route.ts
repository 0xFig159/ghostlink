import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { acceptRelationshipSchema, createRelationshipSchema } from "../validators/relationship.validator";
import { acceptRelationship, createRelationship, listRelationships } from "../services/relationship.service";
import { listCaps } from "../services/capability.service";

export const relationshipsRoute = new Hono()
  .get("/", (c) => c.json({ relationships: listRelationships(), caps: listCaps(c.req.query("ownerAddress")) }))
  .post("/", zValidator("json", createRelationshipSchema), async (c) => {
    const relationship = await createRelationship(c.req.valid("json"));
    return c.json({ relationship }, 201);
  })
  .post("/:id/accept", zValidator("json", acceptRelationshipSchema), async (c) => {
    const relationship = await acceptRelationship(c.req.param("id"), c.req.valid("json").accepterAddress);
    return c.json({ relationship });
  });
