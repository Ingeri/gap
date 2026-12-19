import "server-only";

import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { io } from "next/cache";

const COOKIE = "gap_session";
const MAX_AGE = 60 * 60 * 24 * 7;
export type SessionUser = { id: string; email: string; name: string; role: "USER" | "ARTIST" | "ADMIN"; isActive: boolean };

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be configured in production.");
  return value ?? "local-development-only-gap-auth-secret";
}
function sign(value: string) { return createHmac("sha256", secret()).update(value).digest("base64url"); }
function encode(user: SessionUser) {
  const payload = Buffer.from(JSON.stringify({ ...user, exp: Math.floor(Date.now() / 1000) + MAX_AGE })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}
function decode(token: string | undefined): SessionUser | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (data.exp < Date.now() / 1000 || !["USER", "ARTIST", "ADMIN"].includes(data.role)) return null;
    return { id: data.id, email: data.email, name: data.name, role: data.role, isActive: data.isActive !== false };
  } catch { return null; }
}

export async function createSessionCookie(user: SessionUser) {
  (await cookies()).set(COOKIE, encode(user), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}
export async function getSession(): Promise<SessionUser | null> {
  // Session expiration must be evaluated against request time, not build time.
  await io();
  return decode((await cookies()).get(COOKIE)?.value);
}
export async function clearSessionCookie() {
  (await cookies()).set(COOKIE, "", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 0 });
}

export function verifyPassword(password: string, stored: string, salt: string) {
  const actual = Buffer.from(scryptSync(password, salt, 64).toString("hex"));
  const expected = Buffer.from(stored);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
