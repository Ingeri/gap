import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin, UnauthorizedError } from "@/lib/auth-guard";
import { logActivity } from "@/lib/audit";
import { getSession } from "@/lib/auth";

const schema = z.object({ role: z.enum(["USER", "ARTIST", "ADMIN"]).optional(), isActive: z.boolean().optional() }).refine((value) => value.role !== undefined || value.isActive !== undefined);

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return Response.json({ error: parsed.error.flatten() }, { status: 400 });
    const { id } = await params;
    const actor = await getSession();
    if (actor?.id === id && parsed.data.role && parsed.data.role !== "ADMIN") return Response.json({ error: "You cannot remove your own admin role." }, { status: 400 });
    const user = await prisma.user.update({ where: { id }, data: parsed.data, select: { id: true, email: true, role: true, isActive: true } });
    await logActivity({ actor, action: parsed.data.isActive === false ? "USER_SUSPENDED" : parsed.data.role ? "USER_ROLE_CHANGED" : "USER_UPDATED", entityType: "User", entityId: id, summary: `Updated ${user.email}`, metadata: { role: user.role, isActive: user.isActive } });
    return Response.json(user);
  } catch (error) {
    if (error instanceof UnauthorizedError) return Response.json({ error: "Unauthorized" }, { status: 401 });
    return Response.json({ error: "Unable to update user" }, { status: 500 });
  }
}
