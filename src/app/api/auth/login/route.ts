import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionCookie, verifyPassword } from "@/lib/auth";
import { logActivity } from "@/lib/audit";

const schema = z.object({ email: z.email(), password: z.string().min(1).max(200) });
export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Enter a valid email and password." }, { status: 400 });
  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash, `golden-art-painting:${user.email}`)) return Response.json({ error: "Email or password is incorrect." }, { status: 401 });
    const safeUser = { id: user.id, email: user.email, name: user.name, role: user.role };
    await createSessionCookie(safeUser);
    await logActivity({ actor: safeUser, action: "LOGIN", entityType: "User", entityId: user.id, summary: "Signed in" });
    const next = new URL(request.url).searchParams.get("next");
    const redirectTo = next?.startsWith("/") && !next.startsWith("//") ? next : user.role === "ADMIN" || user.role === "EDITOR" ? "/dashboard" : user.role === "ARTIST" ? "/artist" : "/exhibition";
    return Response.json({ user: safeUser, redirectTo });
  } catch (error) { console.error("Login failed:", error); return Response.json({ error: "Unable to sign in." }, { status: 500 }); }
}
