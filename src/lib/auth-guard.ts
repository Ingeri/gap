export class UnauthorizedError extends Error {
  constructor() {
    super("Authentication is required.");
    this.name = "UnauthorizedError";
  }
}

export async function requireAdmin(_request?: Request): Promise<void> {
  // TODO(phase-6): verify the authenticated session has the ADMIN role.
  if (process.env.NODE_ENV !== "development") throw new UnauthorizedError();
}
