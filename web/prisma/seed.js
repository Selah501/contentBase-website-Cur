const fs = require("node:fs");
const path = require("node:path");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

function readSeed() {
  const p = path.join(__dirname, "seed-data.json");
  return JSON.parse(fs.readFileSync(p, "utf-8"));
}

function toJsonString(v) {
  return JSON.stringify(v ?? []);
}

async function main() {
  const seed = readSeed();

  // upsert catalog (idempotent)
  for (const c of seed.contents ?? []) {
    await prisma.content.upsert({
      where: { slug: c.slug },
      update: {
        kind: c.kind,
        title: c.title,
        summary: c.summary,
        level: c.level,
        minutes: c.minutes ?? null,
        pages: c.pages ?? null,
        tocJson: c.toc ? toJsonString(c.toc) : null,
        bodyMarkdown: c.bodyMarkdown ?? null,
        publishedAt: c.publishedAt ? new Date(c.publishedAt) : null,
        relatedProductSlugsJson: c.relatedProductSlugs
          ? toJsonString(c.relatedProductSlugs)
          : null,
        tagsJson: toJsonString(c.tags ?? []),
        instructor: c.instructor ?? null,
        ratingAvg: Number(c.ratingAvg ?? 0),
        ratingCount: Number(c.ratingCount ?? 0),
      },
      create: {
        slug: c.slug,
        kind: c.kind,
        title: c.title,
        summary: c.summary,
        level: c.level,
        minutes: c.minutes ?? null,
        pages: c.pages ?? null,
        tocJson: c.toc ? toJsonString(c.toc) : null,
        bodyMarkdown: c.bodyMarkdown ?? null,
        publishedAt: c.publishedAt ? new Date(c.publishedAt) : null,
        relatedProductSlugsJson: c.relatedProductSlugs
          ? toJsonString(c.relatedProductSlugs)
          : null,
        tagsJson: toJsonString(c.tags ?? []),
        instructor: c.instructor ?? null,
        ratingAvg: Number(c.ratingAvg ?? 0),
        ratingCount: Number(c.ratingCount ?? 0),
      },
    });
  }

  for (const p of seed.products ?? []) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        kind: p.kind,
        title: p.title,
        summary: p.summary,
        priceKRW: Number(p.priceKRW ?? 0),
        badge: p.badge ?? null,
        tagsJson: toJsonString(p.tags ?? []),
        ratingAvg: Number(p.ratingAvg ?? 0),
        ratingCount: Number(p.ratingCount ?? 0),
      },
      create: {
        slug: p.slug,
        kind: p.kind,
        title: p.title,
        summary: p.summary,
        priceKRW: Number(p.priceKRW ?? 0),
        badge: p.badge ?? null,
        tagsJson: toJsonString(p.tags ?? []),
        ratingAvg: Number(p.ratingAvg ?? 0),
        ratingCount: Number(p.ratingCount ?? 0),
      },
    });
  }

  for (const ch of seed.challenges ?? []) {
    await prisma.challenge.upsert({
      where: { id: ch.id },
      update: {
        title: ch.title,
        subtitle: ch.subtitle,
        days: Number(ch.days ?? 0),
        spark: ch.spark,
      },
      create: {
        id: ch.id,
        title: ch.title,
        subtitle: ch.subtitle,
        days: Number(ch.days ?? 0),
        spark: ch.spark,
      },
    });
  }

  const counts = await Promise.all([
    prisma.content.count(),
    prisma.product.count(),
    prisma.challenge.count(),
  ]);

  console.log(
    `[seed] done. content=${counts[0]} product=${counts[1]} challenge=${counts[2]}`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

