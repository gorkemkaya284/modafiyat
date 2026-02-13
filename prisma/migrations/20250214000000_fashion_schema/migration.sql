-- Drop existing tables (order matters for FK)
DROP TABLE IF EXISTS "Click";
DROP TABLE IF EXISTS "Offer";
DROP TABLE IF EXISTS "Product";

-- CreateTable Product (fashion schema)
CREATE TABLE "Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "image" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable Offer
CREATE TABLE "Offer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "productId" TEXT NOT NULL,
    "store" TEXT NOT NULL,
    "price" REAL NOT NULL,
    "outboundUrl" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Offer_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable Click
CREATE TABLE "Click" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "offerId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Click_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "Offer" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE INDEX "Product_slug_idx" ON "Product"("slug");
CREATE INDEX "Product_category_idx" ON "Product"("category");
CREATE INDEX "Product_brand_idx" ON "Product"("brand");
CREATE INDEX "Product_gender_idx" ON "Product"("gender");

CREATE INDEX "Offer_productId_idx" ON "Offer"("productId");
CREATE INDEX "Offer_store_idx" ON "Offer"("store");
CREATE INDEX "Offer_price_idx" ON "Offer"("price");

CREATE INDEX "Click_offerId_idx" ON "Click"("offerId");
CREATE INDEX "Click_createdAt_idx" ON "Click"("createdAt");
