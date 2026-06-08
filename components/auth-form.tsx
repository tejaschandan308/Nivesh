"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const supabase = createSupabaseBrowserClient();

    const result =
      mode === "signup"
        ? await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/onboarding/profile` }
          })
        : await supabase.auth.signInWithPassword({ email, password });

    if (result.error) {
      setStatus(result.error.message);
      return;
    }

    router.push(mode === "signup" ? "/onboarding/profile" : "/dashboard");
    router.refresh();
  }

  async function google() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/onboarding/profile` }
    });
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
      <h1 className="text-2xl font-semibold">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input
            className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Password
          <input
            className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
            type="password"
            value={password}
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {status ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{status}</p> : null}
        <button className="focus-ring w-full rounded-md bg-leaf-600 px-4 py-3 font-semibold text-white hover:bg-leaf-700" type="submit">
          {mode === "signup" ? "Sign up" : "Log in"}
        </button>
      </form>
      <button className="focus-ring mt-3 w-full rounded-md border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50" onClick={google}>
        Continue with Google
      </button>
    </div>
  );
}
