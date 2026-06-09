"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

type CtaState =
  | { status: "loading" }
  | { status: "logged_out" }
  | { status: "incomplete"; href: string }
  | { status: "complete" };

async function hasRecord(supabase: ReturnType<typeof createSupabaseBrowserClient>, table: string, userId: string) {
  const { data } = await supabase.from(table).select("id").eq("user_id", userId).limit(1).maybeSingle();
  return Boolean(data);
}

export default function LandingPage() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [ctaState, setCtaState] = useState<CtaState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function loadCtaState() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        setCtaState({ status: "logged_out" });
        return;
      }

      const [profile, financial, risk, recommendation] = await Promise.all([
        supabase.from("profiles").select("id").eq("id", user.id).maybeSingle(),
        hasRecord(supabase, "financial_profiles", user.id),
        hasRecord(supabase, "risk_profiles", user.id),
        hasRecord(supabase, "recommendations", user.id)
      ]);

      if (!active) return;

      if (recommendation) {
        setCtaState({ status: "complete" });
        return;
      }

      if (!profile.data) {
        setCtaState({ status: "incomplete", href: "/onboarding/profile" });
      } else if (!financial) {
        setCtaState({ status: "incomplete", href: "/onboarding/financial" });
      } else if (!risk) {
        setCtaState({ status: "incomplete", href: "/onboarding/risk" });
      } else {
        setCtaState({ status: "incomplete", href: "/onboarding/recommendation" });
      }
    }

    loadCtaState();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(() => {
      loadCtaState();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  return (
    <main>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.1fr_0.9fr] md:py-20">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-leaf-700">
              Mutual fund onboarding for India
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold tracking-normal text-slate-950 sm:text-5xl">
              Nivesh helps first-time investors start with clarity.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              Build a risk profile, get an AI-assisted mutual fund allocation, simulate your SIP, and keep an audit trail of how the recommendation was made.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {ctaState.status === "loading" ? (
                <div className="inline-flex items-center justify-center rounded-md border border-slate-200 px-5 py-3 font-semibold text-slate-500">
                  Checking account...
                </div>
              ) : null}
              {ctaState.status === "logged_out" ? (
                <Link href="/signup" className="inline-flex items-center justify-center gap-2 rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700">
                  Get Started <ArrowRight size={18} />
                </Link>
              ) : null}
              {ctaState.status === "incomplete" ? (
                <Link href={ctaState.href} className="inline-flex items-center justify-center gap-2 rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700">
                  Continue Onboarding <ArrowRight size={18} />
                </Link>
              ) : null}
              {ctaState.status === "complete" ? (
                <Link href="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700">
                  Go to Dashboard <ArrowRight size={18} />
                </Link>
              ) : null}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 shadow-soft">
            <div className="rounded-md bg-white p-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-sm text-slate-500">Suggested SIP</p>
                  <p className="text-3xl font-semibold">Rs.10,000</p>
                </div>
                <span className="rounded-full bg-leaf-100 px-3 py-1 text-sm font-medium text-leaf-700">
                  Moderate
                </span>
              </div>
              <div className="mt-5 space-y-4">
                {[
                  ["Large Cap Index", 40],
                  ["Flexi Cap", 30],
                  ["Short Duration Debt", 30]
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span>{label}</span>
                      <span className="font-medium">{value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-leaf-500" style={{ width: `${value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-10 md:grid-cols-3">
        {[
          [ShieldCheck, "Risk-first", "Questionnaire-driven scoring keeps suitability visible before allocation."],
          [Sparkles, "AI-assisted", "Claude generates plain-English portfolio rationale with raw prompts stored."],
          [TrendingUp, "SIP-ready", "Real-time SIP simulation helps investors understand long-term outcomes."]
        ].map(([Icon, title, body]) => (
          <div key={title as string} className="rounded-lg border border-slate-200 bg-white p-5">
            <Icon className="mb-4 text-leaf-700" size={24} />
            <h2 className="text-lg font-semibold">{title as string}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{body as string}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
