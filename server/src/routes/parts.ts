import { Router } from "express";
import { Part } from "../models/index.js";
import { shopAdmin } from "../middleware/admin.js";
import { checkId, validateBody, validateQuery } from "../middleware/validate.js";
import { partFields, removePart, toPart, updatePart } from "../services/partEdit.js";
import { partCreate, partPatch, partsQuery } from "../schemas.js";

const r = Router();
r.param("id", checkId);

// Parts of sellers that are not approved are hidden from the public.
r.get("/parts", validateQuery(partsQuery), async (req, res) => {
  const { source, make, model, category } = req.query as Record<string, string | undefined>;
  const filter: Record<string, unknown> = { hidden: { $ne: true } };
  if (source) filter.source = source;
  if (category) filter.category = category;
  if (make) { // a part matches when it fits the car, fits every car, or is an old single-car part for it
    const car = { make, ...(model ? { model } : {}) };
    filter.$or = [{ universal: true }, { fits: { $elemMatch: car } }, car];
  }
  res.json((await Part.find(filter).limit(200)).map(toPart));
});

r.get("/parts/:id", async (req, res) => {
  const p = await Part.findOne({ _id: req.params.id, hidden: { $ne: true } });
  if (!p) return res.status(404).json({ error: "Part not found" });
  res.json(toPart(p));
});

r.post("/parts", shopAdmin, validateBody(partCreate), async (req, res) => res.status(201).json(toPart(await Part.create(partFields(req.body)))));
r.patch("/parts/:id", shopAdmin, validateBody(partPatch), async (req, res) => {
  if (req.body.price !== undefined && !Number.isInteger(req.body.price)) { // cents are only for China (USD) parts
    const source = req.body.source ?? (await Part.findById(req.params.id))?.source;
    if (source !== "china") return res.status(400).json({ error: "Shop prices are whole RWF" });
  }
  const p = await updatePart({ _id: req.params.id }, req.body);
  if (!p) return res.status(404).json({ error: "Part not found" });
  res.json(toPart(p));
});
r.delete("/parts/:id", shopAdmin, async (req, res) => {
  await removePart({ _id: req.params.id });
  res.json({ ok: true });
});

export default r;
