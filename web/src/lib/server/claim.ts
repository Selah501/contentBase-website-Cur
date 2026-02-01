import { prisma } from "@/lib/server/prisma";

// 로그인 시 익명 데이터(anonId)를 userId로 귀속
export async function claimAnonDataToUser(args: {
  anonId: string;
  userId: string;
}) {
  const { anonId, userId } = args;
  if (!anonId || anonId === "missing") return;

  await prisma.$transaction([
    prisma.order.updateMany({ where: { anonId, userId: null }, data: { userId } }),
    prisma.review.updateMany({ where: { anonId, userId: null }, data: { userId } }),
    prisma.question.updateMany({ where: { anonId, userId: null }, data: { userId } }),
    prisma.answer.updateMany({ where: { anonId, userId: null }, data: { userId } }),
    prisma.like.updateMany({ where: { anonId, userId: null }, data: { userId } }),
    prisma.comment.updateMany({ where: { anonId, userId: null }, data: { userId } }),
    prisma.challengeEntry.updateMany({ where: { anonId, userId: null }, data: { userId } }),
  ]);
}

