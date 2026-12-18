import { getSession } from "@/lib/auth";

export class UnauthorizedError extends Error {
  constructor() { super("Authentication is required."); this.name = "UnauthorizedError"; }
}

export async function requireAdmin(_request?: Request, allowedRoles: Array<"ADMIN" | "EDITOR"> = ["ADMIN"]): Promise<void> {
  const session = await getSession();
  if (!session || !allowedRoles.includes(session.role)) throw new UnauthorizedError();
}
