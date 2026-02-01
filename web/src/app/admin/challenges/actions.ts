"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/server/prisma";
import { requireAdmin } from "@/lib/server/admin";

const ChallengeSchema = z.object({
  id: z.string().min(1).max(64).regex(/^[a-z0-9-]+$/),
  title: z.string().min(1).max(120),
  subtitle: z.string().min(1).max(200),
  days: z.coerce.number().int().min(1).max(365),
  spark: z.string().min(1).max(240),
});

export async function upsertChallengeAction(formData: FormData) {
  await requireAdmin();
  const raw = Object.fromEntries(formData.entries());
  const parsed = ChallengeSchema.safeParse(raw);
  if (!parsed.success) throw new Error("INVALID_INPUT");

  const v = parsed.data;
  await prisma.challenge.upsert({
    where: { id: v.id },
    update: {
      title: v.title,
      subtitle: v.subtitle,
      days: v.days,
      spark: v.spark,
    },
    create: {
      id: v.id,
      title: v.title,
      subtitle: v.subtitle,
      days: v.days,
      spark: v.spark,
    },
  });

  revalidatePath("/admin/challenges");
  revalidatePath("/community/challenges");
  redirect(`/admin/challenges/${v.id}`);
}

export async function deleteChallengeAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("INVALID_INPUT");
  await prisma.challenge.delete({ where: { id } });
  revalidatePath("/admin/challenges");
  revalidatePath("/community/challenges");
  redirect("/admin/challenges");
}

