# PricePilot

Fashion price comparison MVP: catalog with search, category filter, and multi-store offers.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **TailwindCSS**
- **Prisma** + SQLite
- **Zod** for validation
- No external UI libraries

## Commands

```bash
# Install dependencies
npm install

# Copy env and set database URL (SQLite). Keep .env in project root.
cp .env.example .env

# Generate Prisma client and run migrations (fashion schema)
npm run db:generate
npm run db:migrate

# Seed database (200 fashion products, 6 categories, 2–3 offers per product)
npm run db:seed

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If you had an existing DB with the old schema, run `npx prisma migrate reset` to apply the fashion schema and then `npm run db:seed`.

## Build & run production

```bash
npm run build
npm start
```

## Features

- **Home**: Category filter (dresses, shoes, bags, jackets, tshirts, jeans), search by name/brand/category, product cards (image, brand, name, cheapest price), favorites (localStorage).
- **Product detail** (`/p/[slug]`): All store offers, best deal highlight, “Go to store” → `/r/[offerId]`, **Similar products** (same category, normalized name).
- **Redirect** (`/r/[offerId]`): Increments click in DB, redirects to store `outboundUrl`.
- **Favorites**: Client-side (localStorage), list + detail pages, dedicated **Favorites** page.
- **Admin stats** (`/admin/stats`): Top clicked offers (last 7 days), total clicks, clicks per store. No auth for MVP.

## Environment

See `.env.example`. Required:

- `DATABASE_URL` – e.g. `file:./dev.db` for SQLite.

## Data model (Prisma SQLite)

- **Product**: id, slug, name, category, brand, gender, image, createdAt
- **Offer**: id, productId, store, price, outboundUrl, createdAt
- **Click**: id, offerId, createdAt

Indexes on slug, category, brand, gender, productId, store, price, offerId, createdAt.

## API

- `GET /api/search?q=...&category=...` – Search by name/brand/category (fuzzy), sort by cheapest. Returns products with cheapest offer.
- `GET /api/products/[slug]` – Single product with offers and similar products.
- `GET /api/products/by-slugs?slugs=...` – Products by slugs (for favorites).
- `GET /api/admin/stats` – Admin stats (total clicks, last 7 days, top offers, per store).
