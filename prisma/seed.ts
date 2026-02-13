import { PrismaClient } from "@prisma/client";
import { getDatasetForSync } from "../lib/providers/dataset";

const prisma = new PrismaClient();

async function main() {
  const { products, offers } = getDatasetForSync();

  for (const p of products) {
    await prisma.product.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        brand: p.brand,
        gender: p.gender,
        image: p.image,
        color: p.color,
        material: p.material,
        style: p.style,
        createdAt: p.createdAt,
      },
      update: {
        slug: p.slug,
        name: p.name,
        category: p.category,
        brand: p.brand,
        gender: p.gender,
        image: p.image,
        color: p.color,
        material: p.material,
        style: p.style,
      },
    });
  }

  for (const o of offers) {
    await prisma.offer.upsert({
      where: { id: o.id },
      create: {
        id: o.id,
        productId: o.productId,
        store: o.store,
        price: o.price,
        outboundUrl: o.outboundUrl,
        discountPercent: o.discountPercent,
        deliveryTime: o.deliveryTime,
      },
      update: {
        productId: o.productId,
        store: o.store,
        price: o.price,
        outboundUrl: o.outboundUrl,
        discountPercent: o.discountPercent,
        deliveryTime: o.deliveryTime,
      },
    });
  }

  console.log(`Synced ${products.length} products and ${offers.length} offers from dataset.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
