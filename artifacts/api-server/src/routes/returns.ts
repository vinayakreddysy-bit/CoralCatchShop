import { Router, type IRouter } from "express";
import { db, returnRequestsTable, usersTable, ordersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateReturnRequestBody, UpdateReturnRequestBody } from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function buildReturnResponse(r: typeof returnRequestsTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId));
  return {
    id: r.id,
    orderId: r.orderId,
    userId: r.userId,
    userName: user?.name ?? "",
    userEmail: user?.email ?? "",
    type: r.type,
    reason: r.reason,
    status: r.status,
    adminReply: r.adminReply ?? null,
    createdAt: r.createdAt.toISOString(),
  };
}

router.get("/returns", requireAuth, async (req, res): Promise<void> => {
  let returns;
  if (req.userRole === "admin") {
    returns = await db.select().from(returnRequestsTable).orderBy(returnRequestsTable.createdAt);
  } else {
    returns = await db.select().from(returnRequestsTable).where(eq(returnRequestsTable.userId, req.userId!));
  }
  res.json(await Promise.all(returns.map(buildReturnResponse)));
});

router.post("/returns", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateReturnRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, parsed.data.orderId));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }
  if (order.userId !== req.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  const [returnReq] = await db.insert(returnRequestsTable).values({
    orderId: parsed.data.orderId,
    userId: req.userId!,
    type: parsed.data.type,
    reason: parsed.data.reason,
    status: "pending",
  }).returning();

  res.status(201).json(await buildReturnResponse(returnReq));
});

router.get("/returns/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [r] = await db.select().from(returnRequestsTable).where(eq(returnRequestsTable.id, id));
  if (!r) {
    res.status(404).json({ error: "Return request not found" });
    return;
  }
  if (req.userRole !== "admin" && r.userId !== req.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  res.json(await buildReturnResponse(r));
});

router.put("/returns/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const parsed = UpdateReturnRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [r] = await db.update(returnRequestsTable)
    .set({ status: parsed.data.status, adminReply: parsed.data.adminReply })
    .where(eq(returnRequestsTable.id, id))
    .returning();

  if (!r) {
    res.status(404).json({ error: "Return request not found" });
    return;
  }

  res.json(await buildReturnResponse(r));
});

export default router;
