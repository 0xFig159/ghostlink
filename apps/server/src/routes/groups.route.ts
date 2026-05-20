import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createGroup, inviteGroupMember, listGroupMembers, listGroups } from "../services/group.service";
import { createGroupSchema, inviteGroupMemberSchema } from "../validators/group.validator";

export const groupsRoute = new Hono()
  .get("/", (c) => c.json({ groups: listGroups() }))
  .post("/", zValidator("json", createGroupSchema), async (c) => c.json({ group: await createGroup(c.req.valid("json")) }, 201))
  .get("/:id/members", (c) => c.json({ members: listGroupMembers(c.req.param("id")) }))
  .post("/:id/invite", zValidator("json", inviteGroupMemberSchema), (c) => {
    const member = inviteGroupMember(c.req.param("id"), c.req.valid("json"));
    return c.json({ member }, 201);
  });
