"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <Suspense fallback={<main className="px-4 py-12 text-center text-slate-600">Loading signup...</main>}>
      <SignupContent />
    </Suspense>
  );
}

function SignupContent() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  return (
    <main className="px-4 py-12">
      <AuthForm mode="signup" initialEmail={initialEmail} />
      <p className="mt-5 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link className="font-medium text-leaf-700" href="/login">
          Log in
        </Link>
      </p>
    </main>
  );
}
