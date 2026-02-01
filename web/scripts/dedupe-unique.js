/* eslint-disable no-console */
const { PrismaClient } = require("@prisma/client");

async function main() {
  const prisma = new PrismaClient();

  try {
    // 1) Like 중복 제거: (userId,targetType,targetSlug) 기준
    const likeDupGroups = await prisma.like.groupBy({
      by: ["userId", "targetType", "targetSlug"],
      where: { userId: { not: null } },
      _count: { _all: true },
      having: { userId: { _count: { gt: 1 } } },
    });

    let deletedLikes = 0;
    for (const g of likeDupGroups) {
      const rows = await prisma.like.findMany({
        where: {
          userId: g.userId,
          targetType: g.targetType,
          targetSlug: g.targetSlug,
        },
        orderBy: { createdAt: "asc" },
        select: { id: true },
      });
      const toDelete = rows.slice(1).map((r) => r.id);
      if (toDelete.length) {
        const res = await prisma.like.deleteMany({ where: { id: { in: toDelete } } });
        deletedLikes += res.count;
      }
    }

    // 2) ChallengeEntry 중복 제거: (userId,challengeId) 기준
    const entryDupGroups = await prisma.challengeEntry.groupBy({
      by: ["userId", "challengeId"],
      where: { userId: { not: null } },
      _count: { _all: true },
      having: { userId: { _count: { gt: 1 } } },
    });

    let deletedEntries = 0;
    for (const g of entryDupGroups) {
      const rows = await prisma.challengeEntry.findMany({
        where: { userId: g.userId, challengeId: g.challengeId },
        orderBy: { updatedAt: "desc" }, // 최신 1개만 유지
        select: { id: true },
      });
      const toDelete = rows.slice(1).map((r) => r.id);
      if (toDelete.length) {
        const res = await prisma.challengeEntry.deleteMany({ where: { id: { in: toDelete } } });
        deletedEntries += res.count;
      }
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          deletedLikes,
          deletedChallengeEntries: deletedEntries,
          likeDupGroups: likeDupGroups.length,
          challengeEntryDupGroups: entryDupGroups.length,
        },
        null,
        2
      )
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

