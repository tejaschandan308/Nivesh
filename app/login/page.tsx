"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="px-4 py-12 text-center text-slate-600">Checking account...</main>}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [checking, setChecking] = useState(true);
  const initialEmail = searchParams.get("email") || "";

  useEffect(() => {
    let active = true;

    async function checkUser() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user) {
        router.replace("/dashboard");
      } else {
        setChecking(false);
      }
    }

    checkUser();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  if (checking) {
    return <main className="px-4 py-12 text-center text-slate-600">Checking account...</main>;
  }

  return (
    <main className="px-4 py-12">
      <AuthForm mode="login" initialEmail={initialEmail} />
      <p className="mt-5 text-center text-sm text-slate-600">
        New to Nivesh?{" "}
        <Link className="font-medium text-leaf-700" href="/signup">
          Create an account
        </Link>
      </p>
    </main>
  );
}
