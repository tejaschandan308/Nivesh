"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth-form";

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

  return (
    <main className="px-[clamp(16px,4vw,32px)] py-12">
      <AuthForm mode="signup" initialEmail={initialEmail} />
      <p className="mt-5 text-center text-sm text-[color:var(--text-2)]">
        Already have an account?{" "}
        <Link className="font-semibold text-[color:var(--primary)]" href="/login">
          Log in
        </Link>
      </p>
    </main>
  );
}
