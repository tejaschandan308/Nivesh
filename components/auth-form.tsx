"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function AuthForm({ mode, initialEmail = "" }: { mode: "login" | "signup"; initialEmail?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<React.ReactNode | null>(null);
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    setEmail(initialEmail);
  }, [initialEmail]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setResendStatus("idle");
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
      const encodedEmail = encodeURIComponent(email.trim());
      const message = result.error.message;

      if (mode === "login" && message.includes("Invalid login credentials")) {
        setStatus(
          <>
            No account found with this email. Would you like to{" "}
            <Link className="font-semibold underline" href={`/signup?email=${encodedEmail}`}>
              create an account instead
            </Link>
            ?
          </>
        );
        return;
      }

      if (mode === "login" && message.includes("Email not confirmed")) {
        setStatus(
          <>
            <span>Please confirm your email first. Check your inbox for the confirmation link.</span>
            <button className="mt-2 block font-semibold underline" type="button" onClick={resendConfirmation}>
              Resend confirmation email
            </button>
          </>
        );
        return;
      }

      if (mode === "signup" && message.includes("User already registered")) {
        setStatus(
          <>
            An account with this email already exists.{" "}
            <Link className="font-semibold underline" href={`/login?email=${encodedEmail}`}>
              Log in instead
            </Link>
            ?
          </>
        );
        return;
      }

      setStatus(result.error.message);
      return;
    }

    router.push(mode === "signup" ? "/onboarding/profile" : "/dashboard");
    router.refresh();
  }

  async function resendConfirmation() {
    setResendStatus("sending");
    const supabase = createSupabaseBrowserClient();
    const result = await supabase.auth.resend({
      type: "signup",
      email
    });

    setResendStatus(result.error ? "error" : "sent");
  }

  async function google() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/onboarding/profile` }
    });
  }

  return (
    <div className="n-card mx-auto max-w-md">
      <h1 className="page-h text-[color:var(--text)]">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
      <form className="mt-6 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-semibold text-[color:var(--text)]">
          Email
          <input
            className="n-input mt-2"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-semibold text-[color:var(--text)]">
          Password
          <input
            className="n-input mt-2"
            type="password"
            value={password}
            minLength={6}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {status ? (
          <div className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">
            {status}
            {resendStatus === "sending" ? <p className="mt-2 font-semibold">Sending...</p> : null}
            {resendStatus === "sent" ? <p className="mt-2 font-semibold">Email resent ✓</p> : null}
            {resendStatus === "error" ? <p className="mt-2 font-semibold">Couldn&apos;t resend email. Try again.</p> : null}
          </div>
        ) : null}
        <button className="btn-primary w-full" type="submit">
          {mode === "signup" ? "Sign up" : "Log in"}
        </button>
      </form>
      <button className="btn-outline mt-3 w-full" onClick={google}>
        Continue with Google
      </button>
    </div>
  );
}
