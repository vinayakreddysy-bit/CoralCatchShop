import { Router, type IRouter } from "express";
import { db, ordersTable, usersTable, productsTable, returnRequestsTable } from "@workspace/db";
import { eq, count, sum, desc, gte, sql } from "drizzle-orm";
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

router.get("/dashboard/analytics", requireAdmin, async (_req, res): Promise<void> => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  // Daily revenue + orders (last 30 days)
  const dailyRows = await db.execute(sql`
    SELECT
      TO_CHAR(DATE_TRUNC('day', created_at), 'YYYY-MM-DD') AS date,
      COALESCE(SUM(total_amount::numeric), 0)::float AS revenue,
      COUNT(*)::int AS orders
    FROM orders
    WHERE created_at >= ${thirtyDaysAgo}
    GROUP BY DATE_TRUNC('day', created_at)
    ORDER BY DATE_TRUNC('day', created_at)
  `);

  // Monthly revenue + orders (last 12 months)
  const monthlyRows = await db.execute(sql`
    SELECT
      TO_CHAR(DATE_TRUNC('month', created_at), 'Mon YYYY') AS month,
      TO_CHAR(DATE_TRUNC('month', created_at), 'YYYY-MM') AS sort_key,
      COALESCE(SUM(total_amount::numeric), 0)::float AS revenue,
      COUNT(*)::int AS orders
    FROM orders
    WHERE created_at >= ${twelveMonthsAgo}
    GROUP BY DATE_TRUNC('month', created_at)
    ORDER BY DATE_TRUNC('month', created_at)
  `);

  // Orders by status
  const statusRows = await db.execute(sql`
    SELECT status, COUNT(*)::int AS count
    FROM orders
    GROUP BY status
    ORDER BY count DESC
  `);

  // Top products by revenue extracted from JSON items
  const topProductRows = await db.execute(sql`
    SELECT
      item->>'productName' AS name,
      SUM((item->>'subtotal')::numeric)::float AS revenue,
      SUM((item->>'quantity')::int)::int AS units
    FROM orders, jsonb_array_elements(items) AS item
    GROUP BY item->>'productName'
    ORDER BY revenue DESC
    LIMIT 5
  `);

  // City-wise order distribution
  const cityRows = await db.execute(sql`
    SELECT shipping_city AS city, COUNT(*)::int AS orders,
      COALESCE(SUM(total_amount::numeric),0)::float AS revenue
    FROM orders
    GROUP BY shipping_city
    ORDER BY orders DESC
    LIMIT 6
  `);

  res.json({
    daily: dailyRows.rows,
    monthly: monthlyRows.rows,
    statusBreakdown: statusRows.rows,
    topProducts: topProductRows.rows,
    cityBreakdown: cityRows.rows,
  });
});

export default router;
