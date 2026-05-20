import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { generateProof, listProofs, verifyProof } from "../services/proof.service";
import { generateProofSchema, generateZkProofSchema, verifyProofSchema } from "../validators/proof.validator";

export const proofsRoute = new Hono()
  .get("/", (c) => c.json({ proofs: listProofs() }))
  .post("/generate", zValidator("json", generateProofSchema), async (c) => c.json({ proof: await generateProof(c.req.valid("json")) }, 201))
  .post("/zk/generate", zValidator("json", generateZkProofSchema), async (c) => c.json({ proof: await generateProof(c.req.valid("json")) }, 201))
  .post("/zk/verify", zValidator("json", verifyProofSchema), (c) => c.json(verifyProof(c.req.valid("json"))))
  .post("/verify", zValidator("json", verifyProofSchema), (c) => c.json(verifyProof(c.req.valid("json"))));
