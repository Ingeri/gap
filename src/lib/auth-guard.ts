import { getSession, type SessionUser } from "@/lib/auth";

export class UnauthorizedError extends Error {
  constructor() { super("Authentication is required."); this.name = "UnauthorizedError"; }
}

export async function requireAuth(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new UnauthorizedError();
  return session;
}

export class ForbiddenError extends Error { constructor(){super("Forbidden");this.name="ForbiddenError";} }
export async function requireRole(roles: SessionUser["role"][]): Promise<SessionUser> {
  const session = await requireAuth();
  if (!roles.includes(session.role)) throw new ForbiddenError();
  return session;
}
export async function requireAdmin(request?: Request): Promise<void> { void request; await requireRole(["ADMIN"]); }
