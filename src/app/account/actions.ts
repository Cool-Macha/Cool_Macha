"use server";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb, schema } from "@/lib/db";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";

type S = { error: string };
const safeNext = (n: FormDataEntryValue | null) => {
  const s = String(n || "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "";
};

export async function login(_: S, fd: FormData): Promise<S> {
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const password = String(fd.get("password") || "");
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, email));
  if (!u || !(await verifyPassword(password, u.passwordHash))) return { error: "Wrong email or password." };
  await createSession(u);
  redirect(safeNext(fd.get("next")) || (u.role === "admin" ? "/admin" : "/account"));
}

const reg = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export async function register(_: S, fd: FormData): Promise<S> {
  const p = reg.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  const db = await getDb();
  const [exists] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, p.data.email));
  if (exists) return { error: "An account with this email already exists. Try logging in." };
  const [u] = await db
    .insert(schema.users)
    .values({ name: p.data.name, email: p.data.email, passwordHash: await hashPassword(p.data.password) })
    .returning();
  // Link earlier guest orders placed with the same email
  await db.update(schema.orders).set({ userId: u.id }).where(eq(schema.orders.email, u.email));
  await createSession(u);
  redirect(safeNext(fd.get("next")) || "/account");
}

export async function logout() {
  await destroySession();
  redirect("/");
}
