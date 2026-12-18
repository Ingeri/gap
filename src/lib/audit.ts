import "server-only";
import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";

export async function logActivity(input: { actor?: SessionUser | null; action: string; entityType: string; entityId?: string | null; summary: string; metadata?: Record<string, unknown> | null }) {
  try {
    await prisma.activityLog.create({ data: {
      actorId: input.actor?.id ?? null,
      actorEmail: input.actor?.email ?? "system",
      actorRole: input.actor?.role ?? "SYSTEM",
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      summary: input.summary,
      metadata: input.metadata as object | undefined,
    } });
  } catch (error) { console.error("Activity log write failed:", error); }
}
