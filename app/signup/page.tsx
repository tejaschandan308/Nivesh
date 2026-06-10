"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="px-[clamp(16px,4vw,32px)] py-12 text-center text-[color:var(--text-2)]">Loading signup...</main>}>
      <SignupContent />
    </Suspense>
  );
}

function SignupContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<React.ReactNode | null>(null);
  const [successEmail, setSuccessEmail] = useState<string | null>(null);
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [resendDisabled, setResendDisabled] = useState(false);

  useEffect(() => {
    setEmail(initialEmail);
  }, [initialEmail]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const supabase = createSupabaseBrowserClient();
    const result = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/onboarding/profile` }
    });

    if (result.error) {
      const encodedEmail = encodeURIComponent(email.trim());
      const message = result.error.message;

      if (message.includes("User already registered")) {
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

      setStatus(message);
      return;
    }

    await supabase.auth.signOut();
    setSuccessEmail(email.trim());
  }

  async function resendConfirmation() {
    if (!successEmail) return;

    setResendStatus("sending");
    setResendDisabled(true);

    const supabase = createSupabaseBrowserClient();
    const result = await supabase.auth.resend({
      type: "signup",
      email: successEmail
    });

    setResendStatus(result.error ? "error" : "sent");
    window.setTimeout(() => setResendDisabled(false), 30000);
  }

  async function google() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/onboarding/profile` }
    });
  }

  if (successEmail) {
    return (
      <main className="px-[clamp(16px,4vw,32px)] py-12">
        <div className="n-card mx-auto max-w-md text-center">
          <Mail className="mx-auto text-[color:var(--primary)]" size={48} />
          <h1 className="page-h mt-4 text-[color:var(--text)]">Check your inbox</h1>
          <p className="mt-3 text-[color:var(--text-2)]">
            We&apos;ve sent a confirmation link to {successEmail}. Click it to activate your account.
          </p>
          <button className="btn-outline mt-6 w-full" disabled={resendDisabled || resendStatus === "sending"} onClick={resendConfirmation}>
            {resendStatus === "sent" ? "Email resent ✓" : resendStatus === "sending" ? "Sending..." : "Resend confirmation email"}
          </button>
          {resendStatus === "error" ? <p className="mt-3 text-sm text-[color:var(--error)]">Couldn&apos;t resend email. Try again.</p> : null}
          <p className="mt-5 text-sm text-[color:var(--text-2)]">
            Wrong email?{" "}
            <Link className="font-semibold text-[color:var(--primary)]" href="/signup">
              Go back and sign up again.
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="px-[clamp(16px,4vw,32px)] py-12">
      <div className="n-card mx-auto max-w-md">
        <h1 className="page-h text-[color:var(--text)]">Create your account</h1>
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
          {status ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">{status}</p> : null}
          <button className="btn-primary w-full" type="submit">
            Sign up
          </button>
        </form>
        <button className="btn-outline mt-3 w-full" onClick={google}>
          Continue with Google
        </button>
      </div>
      <p className="mt-5 text-center text-sm text-[color:var(--text-2)]">
        Already have an account?{" "}
        <Link className="font-semibold text-[color:var(--primary)]" href="/login">
          Log in
        </Link>
      </p>
    </main>
  );
}
