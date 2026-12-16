import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { eq } from "drizzle-orm";
import { getDb, schema } from "./db";

const COOKIE = "cm_session";
const enc = new TextEncoder();

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is not set");
  return enc.encode(s || "dev-only-secret-change-me");
}

export { hashPassword, verifyPassword } from "./auth-hash";

export type SessionUser = { id: number; email: string; name: string; role: string };

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ uid: user.id })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const db = await getDb();
    const [u] = await db
      .select({ id: schema.users.id, email: schema.users.email, name: schema.users.name, role: schema.users.role })
      .from(schema.users)
      .where(eq(schema.users.id, Number(payload.uid)));
    return u ?? null;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const u = await getCurrentUser();
  return u && u.role === "admin" ? u : null;
}
