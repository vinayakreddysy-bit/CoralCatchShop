import { Router, type IRouter } from "express";
import { db, faqsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/faqs", async (_req, res): Promise<void> => {
  const faqs = await db.select().from(faqsTable).orderBy(asc(faqsTable.sortOrder));
  res.json(faqs);
});

router.post("/faqs", requireAdmin, async (req, res): Promise<void> => {
  const { question, answer, category, sortOrder } = req.body;
  if (!question || !answer) {
    res.status(400).json({ error: "question and answer are required" });
    return;
  }
  const [faq] = await db.insert(faqsTable).values({
    question,
    answer,
    category: category ?? null,
    sortOrder: sortOrder ?? 0,
  }).returning();
  res.status(201).json(faq);
});

router.put("/faqs/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { question, answer, category, sortOrder } = req.body;
  if (!question || !answer) {
    res.status(400).json({ error: "question and answer are required" });
    return;
  }
  const [faq] = await db.update(faqsTable).set({
    question,
    answer,
    category: category ?? null,
    sortOrder: sortOrder ?? 0,
  }).where(eq(faqsTable.id, id)).returning();
  if (!faq) {
    res.status(404).json({ error: "FAQ not found" });
    return;
  }
  res.json(faq);
});

router.delete("/faqs/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(faqsTable).where(eq(faqsTable.id, id));
  res.json({ message: "FAQ deleted" });
});

export default router;
