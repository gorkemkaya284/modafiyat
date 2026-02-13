-- AlterTable Product: add color, material, style
ALTER TABLE "Product" ADD COLUMN "color" TEXT;
ALTER TABLE "Product" ADD COLUMN "material" TEXT;
ALTER TABLE "Product" ADD COLUMN "style" TEXT;

-- AlterTable Offer: add discountPercent, deliveryTime
ALTER TABLE "Offer" ADD COLUMN "discountPercent" REAL;
ALTER TABLE "Offer" ADD COLUMN "deliveryTime" TEXT;
