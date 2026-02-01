"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/server/prisma";
import { requireAdmin } from "@/lib/server/admin";

export async function updateOrderStatusAction(args: {
  orderId: string;
  status: string;
}) {
  await requireAdmin();
  await prisma.order.update({
    where: { id: args.orderId },
    data: { status: args.status },
  });
  revalidatePath("/admin/orders");
}

export async function updatePaymentStatusAction(args: {
  orderId: string;
  paymentStatus: "UNPAID" | "PAID" | "FAILED" | "REFUNDED";
}) {
  await requireAdmin();
  await prisma.order.update({
    where: { id: args.orderId },
    data: { paymentStatus: args.paymentStatus },
  });
  revalidatePath("/admin/orders");
}

