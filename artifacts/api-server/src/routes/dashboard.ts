import { Router, type IRouter } from "express";
import { db, ordersTable, usersTable, productsTable, returnRequestsTable } from "@workspace/db";
import { eq, count, sum, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAdmin, async (_req, res): Promise<void> => {
  const [ordersCount] = await db.select({ count: count() }).from(ordersTable);
  const [pendingCount] = await db.select({ count: count() }).from(ordersTable).where(eq(ordersTable.status, "pending"));
  const [revenueResult] = await db.select({ total: sum(ordersTable.totalAmount) }).from(ordersTable);
  const [customersCount] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "customer"));
  const [productsCount] = await db.select({ count: count() }).from(productsTable);
  const [pendingReturns] = await db.select({ count: count() }).from(returnRequestsTable).where(eq(returnRequestsTable.status, "pending"));

  const recentOrders = await db.select().from(ordersTable).orderBy(desc(ordersTable.createdAt)).limit(10);
  const recentOrdersFormatted = await Promise.all(recentOrders.map(async (order) => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId));
    return {
      id: order.id,
      userId: order.userId,
      userName: user?.name ?? "",
      userEmail: user?.email ?? "",
      status: order.status,
      items: order.items,
      totalAmount: parseFloat(order.totalAmount),
      shippingAddress: order.shippingAddress,
      shippingCity: order.shippingCity,
      shippingState: order.shippingState,
      shippingPincode: order.shippingPincode,
      phoneNumber: order.phoneNumber,
      notes: order.notes ?? null,
      createdAt: order.createdAt.toISOString(),
    };
  }));

  res.json({
    totalOrders: ordersCount.count,
    pendingOrders: pendingCount.count,
    totalRevenue: revenueResult.total ? parseFloat(String(revenueResult.total)) : 0,
    totalCustomers: customersCount.count,
    totalProducts: productsCount.count,
    pendingReturns: pendingReturns.count,
    recentOrders: recentOrdersFormatted,
  });
});

export default router;
