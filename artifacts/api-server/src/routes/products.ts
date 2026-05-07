import { Router, type IRouter } from "express";
import { db, productsTable, categoriesTable, reviewsTable } from "@workspace/db";
import { eq, ne, avg, count, sql, and, ilike } from "drizzle-orm";
import {
  CreateProductBody,
  GetProductParams,
  UpdateProductParams,
  DeleteProductParams,
  GetRecommendedProductsParams,
  ListProductsQueryParams,
} from "@workspace/api-zod";
import { requireAdmin } from "../middlewares/auth";

const router: IRouter = Router();

async function buildProductResponse(product: typeof productsTable.$inferSelect) {
  const category = await db.select().from(categoriesTable).where(eq(categoriesTable.id, product.categoryId));
  const reviewStats = await db
    .select({ avg: avg(reviewsTable.rating), count: count(reviewsTable.id) })
    .from(reviewsTable)
    .where(eq(reviewsTable.productId, product.id));

  return {
    id: product.id,
    name: product.name,
    description: product.description ?? null,
    price: parseFloat(product.price),
    categoryId: product.categoryId,
    categoryName: category[0]?.name ?? null,
    images: product.images ?? [],
    colorOptions: product.colorOptions ?? [],
    quantity: product.quantity,
    featured: product.featured,
    averageRating: reviewStats[0]?.avg ? parseFloat(String(reviewStats[0].avg)) : null,
    reviewCount: reviewStats[0]?.count ?? 0,
    createdAt: product.createdAt.toISOString(),
  };
}

router.get("/products/featured", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).where(eq(productsTable.featured, true)).limit(12);
  const result = await Promise.all(products.map(buildProductResponse));
  res.json(result);
});

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let query = db
    .select({ product: productsTable, category: categoriesTable })
    .from(productsTable)
    .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

  const conditions = [];

  if (params.category) {
    const cat = await db.select().from(categoriesTable).where(eq(categoriesTable.slug, params.category));
    if (cat[0]) {
      conditions.push(eq(productsTable.categoryId, cat[0].id));
    }
  }

  if (params.featured !== undefined) {
    conditions.push(eq(productsTable.featured, params.featured));
  }

  if (params.search) {
    conditions.push(ilike(productsTable.name, `%${params.search}%`));
  }

  const rows = conditions.length > 0
    ? await db.select({ product: productsTable, category: categoriesTable })
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id))
        .where(and(...conditions))
    : await db.select({ product: productsTable, category: categoriesTable })
        .from(productsTable)
        .leftJoin(categoriesTable, eq(productsTable.categoryId, categoriesTable.id));

  const result = await Promise.all(rows.map(async (row) => {
    const reviewStats = await db
      .select({ avg: avg(reviewsTable.rating), count: count(reviewsTable.id) })
      .from(reviewsTable)
      .where(eq(reviewsTable.productId, row.product.id));

    return {
      id: row.product.id,
      name: row.product.name,
      description: row.product.description ?? null,
      price: parseFloat(row.product.price),
      categoryId: row.product.categoryId,
      categoryName: row.category?.name ?? null,
      images: row.product.images ?? [],
      colorOptions: row.product.colorOptions ?? [],
      quantity: row.product.quantity,
      featured: row.product.featured,
      averageRating: reviewStats[0]?.avg ? parseFloat(String(reviewStats[0].avg)) : null,
      reviewCount: reviewStats[0]?.count ?? 0,
      createdAt: row.product.createdAt.toISOString(),
    };
  }));

  res.json(result);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(await buildProductResponse(product));
});

router.get("/products/:id/recommended", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, id));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const recommended = await db.select().from(productsTable)
    .where(and(eq(productsTable.categoryId, product.categoryId), ne(productsTable.id, id)))
    .limit(6);

  const result = await Promise.all(recommended.map(buildProductResponse));
  res.json(result);
});

router.post("/products", requireAdmin, async (req, res): Promise<void> => {
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.insert(productsTable).values({
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    price: String(parsed.data.price),
    categoryId: parsed.data.categoryId,
    images: parsed.data.images ?? [],
    colorOptions: parsed.data.colorOptions ?? [],
    quantity: parsed.data.quantity,
    featured: parsed.data.featured ?? false,
  }).returning();

  res.status(201).json(await buildProductResponse(product));
});

router.put("/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.update(productsTable).set({
    name: parsed.data.name,
    description: parsed.data.description ?? null,
    price: String(parsed.data.price),
    categoryId: parsed.data.categoryId,
    images: parsed.data.images ?? [],
    colorOptions: parsed.data.colorOptions ?? [],
    quantity: parsed.data.quantity,
    featured: parsed.data.featured ?? false,
  }).where(eq(productsTable.id, id)).returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(await buildProductResponse(product));
});

router.delete("/products/:id", requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  await db.delete(productsTable).where(eq(productsTable.id, id));
  res.json({ message: "Product deleted" });
});

export default router;
