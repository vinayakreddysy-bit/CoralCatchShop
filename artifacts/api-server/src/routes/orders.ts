import { Router, type IRouter } from "express";
import { db, ordersTable, usersTable, cartItemsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateOrderBody, UpdateOrderStatusBody } from "@workspace/api-zod";
import { requireAuth, requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

interface OrderItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  selectedColor: string | null;
  subtotal: number;
}

async function buildOrderResponse(order: typeof ordersTable.$inferSelect) {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, order.userId));
  return {
    id: order.id,
    userId: order.userId,
    userName: user?.name ?? "",
    userEmail: user?.email ?? "",
    status: order.status,
    items: order.items as OrderItem[],
    totalAmount: parseFloat(order.totalAmount),
    shippingAddress: order.shippingAddress,
    shippingCity: order.shippingCity,
    shippingState: order.shippingState,
    shippingPincode: order.shippingPincode,
    phoneNumber: order.phoneNumber,
    notes: order.notes ?? null,
    createdAt: order.createdAt.toISOString(),
  };
}

router.get("/orders", requireAuth, async (req, res): Promise<void> => {
  let orders;
  if (req.userRole === "admin") {
    orders = await db.select().from(ordersTable).orderBy(ordersTable.createdAt);
  } else {
    orders = await db.select().from(ordersTable).where(eq(ordersTable.userId, req.userId!));
  }
  res.json(await Promise.all(orders.map(buildOrderResponse)));
});

router.post("/orders", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateOrderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const cartItems = await db
    .select({ cartItem: cartItemsTable, product: productsTable })
    .from(cartItemsTable)
    .leftJoin(productsTable, eq(cartItemsTable.productId, productsTable.id))
    .where(eq(cartItemsTable.userId, req.userId!));

  if (cartItems.length === 0) {
    res.status(400).json({ error: "Cart is empty" });
    return;
  }

  const items: OrderItem[] = cartItems
    .filter((i) => i.product !== null)
    .map((i) => {
      const price = parseFloat(i.product!.price);
      return {
        productId: i.cartItem.productId,
        productName: i.product!.name,
        price,
        quantity: i.cartItem.quantity,
        selectedColor: i.cartItem.selectedColor ?? null,
        subtotal: price * i.cartItem.quantity,
      };
    });

  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const [order] = await db.insert(ordersTable).values({
    userId: req.userId!,
    status: "pending",
    items,
    totalAmount: String(totalAmount),
    shippingAddress: parsed.data.shippingAddress,
    shippingCity: parsed.data.shippingCity,
    shippingState: parsed.data.shippingState,
    shippingPincode: parsed.data.shippingPincode,
    phoneNumber: parsed.data.phoneNumber,
    notes: parsed.data.notes ?? null,
  }).returning();

  await db.delete(cartItemsTable).where(eq(cartItemsTable.userId, req.userId!));

  res.status(201).json(await buildOrderResponse(order));
});

router.get("/orders/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id));
  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (req.userRole !== "admin" && order.userId !== req.userId) {
    res.status(403).json({ error: "Access denied" });
    return;
  }

  res.json(await buildOrderResponse(order));
});

router.put("/orders/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const parsed = UpdateOrderStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [order] = await db.update(ordersTable)
    .set({ status: parsed.data.status })
    .where(eq(ordersTable.id, id))
    .returning();

  if (!order) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  res.json(await buildOrderResponse(order));
});

export default router;
