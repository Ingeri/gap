import "server-only";

import { prisma } from "@/lib/prisma";

export async function createNotification(input: {
  userId: string;
  type: "BID_OUTBID" | "BID_WINNING" | "BID_RECEIVED" | "INQUIRY_REPLY" | "ARTWORK_STATUS" | "SYSTEM";
  title: string;
  message: string;
  link?: string;
}) {
  await prisma.notification.create({ data: input });
}
