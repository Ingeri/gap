import { getSession, type SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export class UnauthorizedError extends Error {
  constructor() { super("Authentication is required."); this.name = "UnauthorizedError"; }
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { isActive: true } });
  if (!user) throw new UnauthorizedError();
  if (!user.isActive) throw new SuspendedError();
  return session;
}

export class SuspendedError extends Error { constructor(){super("Forbidden");this.name="SuspendedError";} }

export class ForbiddenError extends Error { constructor(){super("Forbidden");this.name="ForbiddenError";} }
export async function requireRole(roles: SessionUser["role"][]): Promise<SessionUser> {
  const session = await requireAuth();
  if (!roles.includes(session.role)) throw new ForbiddenError();
  return session;
}
export async function requireAdmin(request?: Request): Promise<void> { void request; await requireRole(["ADMIN"]); }

export async function assertArtworkOwnership(user: SessionUser, artworkId: string) {
  if (user.role === "ADMIN") return;
  const artwork = await prisma.artwork.findUnique({ where: { id: artworkId }, select: { artistId: true } });
  if (!artwork || artwork.artistId !== user.id) throw new ForbiddenError();
}
