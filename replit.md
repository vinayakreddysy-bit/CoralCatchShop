# Coral Catch — Premium Fish Food

An e-commerce website for Coral Catch selling premium organic fish food, live fish, and aquarium accessories.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/coral-catch run dev` — run the frontend (port 19444)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — express-session secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, wouter (routing), React Query, shadcn/ui, Tailwind v4
- API: Express 5 with express-session (cookie-based auth)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec at `lib/api-spec/openapi.yaml`)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/coral-catch/` — React frontend (customer-facing storefront)
- `artifacts/api-server/` — Express API server
- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI spec
- `lib/api-client-react/src/generated/` — generated React Query hooks (do not edit)
- `lib/api-zod/src/generated/` — generated Zod schemas (do not edit)
- `artifacts/api-server/src/db/schema.ts` — Drizzle DB schema
- `artifacts/api-server/src/routes/` — route files per resource
- `artifacts/coral-catch/src/index.css` — theme (navy #1a3a5c + teal #20c997)
- `artifacts/coral-catch/src/context/AuthContext.tsx` — global auth state
- `artifacts/coral-catch/src/pages/` — all page components
- `artifacts/coral-catch/src/components/` — Navbar, Footer, ProductCard

## Architecture decisions

- Session-based auth using express-session with PostgreSQL-backed sessions via `SESSION_SECRET`
- `credentials: "include"` set globally in `lib/api-client-react/src/custom-fetch.ts` so session cookies are sent with every API call
- Auth state is bootstrapped by a direct fetch to `/api/auth/me` on mount (not via the generated hook) to avoid query-key confusion
- All monetary values stored/displayed in INR (₹)
- Products support multiple images (array), color/size variants (colorOptions array), and stock tracking

## Product

- **Home page** — hero, trust badges, category cards, featured products, brand story
- **Shop page** — browse all products with category filter tabs + search
- **Product detail** — images, description, stock, color options, quantity selector, Buy Now + Add to Cart, customer reviews, recommended products
- **Cart** — item management (qty +/−, remove), order summary, checkout CTA
- **Checkout** — delivery address form (COD payment), order placement
- **Orders** — list + detail with order status progress tracker
- **Return/Exchange** — submit requests per order, track status + admin replies
- **Account** — register, login, logout via navbar dropdown
- **FAQ** — accordion grouped by category, seeded from DB
- **Privacy Policy** — full policy page

## User preferences

- No emojis anywhere in the UI
- Prices in INR (₹), not USD
- Indian address format (pincode, state, city)
- Indian mobile number validation (starts with 6-9, 10 digits)

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- The Orval-generated hooks require `queryKey` whenever passing `{ query: { enabled: ... } }` — always pair with the generated key function
- Express 5 route params can be arrays — always use `Array.isArray(req.params.id) ? req.params.id[0] : req.params.id`
- `pnpm run dev` at root doesn't work — use individual workflow commands or Replit workflows

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
