"use client";
import Link from "next/link";
import { useActionState } from "react";
import { login, register } from "./actions";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : register, { error: "" });
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-5xl text-center">{mode === "login" ? "Welcome back" : "Join the Macha Army"}</h1>
      <form action={action} className="mt-8 bg-white border border-line rounded-2xl p-6 space-y-4">
        <input type="hidden" name="next" value={next ?? ""} />
        {mode === "register" && (
          <div><label className="label" htmlFor="name">Name</label><input id="name" name="name" required className="input" autoComplete="name" /></div>
        )}
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" autoComplete="email" /></div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={mode === "register" ? 8 : 1} className="input" autoComplete={mode === "login" ? "current-password" : "new-password"} />
        </div>
        {state.error && <p className="text-chilli text-sm">{state.error}</p>}
        <button disabled={pending} className="btn btn-primary w-full">{pending ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
      </form>
      <p className="text-center text-sm mt-5">
        {mode === "login" ? <>New here? <Link href={`/account/register${next ? `?next=${next}` : ""}`} className="underline font-semibold">Create an account</Link></> : <>Already have an account? <Link href="/account/login" className="underline font-semibold">Log in</Link></>}
      </p>
    </div>
  );
}
