"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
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
      <section className="border-b bg-[color:var(--surface)]" style={{ borderColor: "var(--border)" }}>
        <div className="page-shell grid gap-10 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-20">
          <div className="flex flex-col justify-center">
            <p className="mb-5 inline-flex w-fit rounded-full border px-4 py-2 text-sm font-semibold text-[color:var(--primary)]" style={{ background: "var(--accent-tint)", borderColor: "var(--card-border)" }}>
              Ready in under 10 minutes
            </p>
            <h1 className="font-accent hero-h max-w-3xl text-[color:var(--text)]">
              Nivesh helps first-time investors start with clarity.
            </h1>
            <p className="lead mt-5 max-w-2xl">
              Build a risk profile, get an AI-assisted mutual fund allocation, simulate your SIP, and keep an audit trail of how the recommendation was made.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {ctaState.status === "loading" ? (
                <div className="btn-outline text-[color:var(--text-2)]">
                  Checking account...
                </div>
              ) : null}
              {ctaState.status === "logged_out" ? (
                <Link href="/signup" className="btn-primary">
                  Get Started <ArrowRight size={18} />
                </Link>
              ) : null}
              {ctaState.status === "incomplete" ? (
                <Link href={ctaState.href} className="btn-primary">
                  Continue Onboarding <ArrowRight size={18} />
                </Link>
              ) : null}
              {ctaState.status === "complete" ? (
                <Link href="/dashboard" className="btn-primary">
                  Go to Dashboard <ArrowRight size={18} />
                </Link>
              ) : null}
            </div>
            <p className="mt-5 flex items-center gap-2 text-sm font-medium text-[color:var(--text-2)]">
              <CheckCircle2 size={17} className="text-[color:var(--success)]" />
              Educational guidance with transparent recommendation history.
            </p>
          </div>
          <div className="hidden md:block">
            <div className="n-card">
              <div className="flex items-center justify-between border-b pb-5" style={{ borderColor: "var(--border)" }}>
                <div>
                  <p className="label">Your Portfolio</p>
                  <p className="mt-1 text-2xl font-semibold text-[color:var(--text)]">Moderate growth</p>
                </div>
                <span className="risk-badge-moderate rounded-full px-4 py-2 text-sm font-semibold">
                  Moderate
                </span>
              </div>
              <div className="mt-6 h-3 overflow-hidden rounded-full bg-[color:var(--border)]">
                <div className="flex h-full">
                  <span className="h-full w-[40%] bg-[color:var(--primary)]" />
                  <span className="h-full w-[30%] bg-[color:var(--accent)]" />
                  <span className="h-full w-[30%] bg-[color:var(--success)]" />
                </div>
              </div>
              <div className="mt-6 space-y-4">
                {[
                  ["Large Cap Index", 40],
                  ["Flexi Cap", 30],
                  ["Short Duration Debt", 30]
                ].map(([label, value]) => (
                  <div key={label as string} className="rounded-[var(--radius-ctrl)] border p-4" style={{ borderColor: "var(--border)" }}>
                    <div className="flex justify-between gap-4 text-sm">
                      <span className="font-semibold text-[color:var(--text)]">{label}</span>
                      <span className="font-semibold text-[color:var(--primary)]">{value}%</span>
                    </div>
                    <p className="mt-1 text-xs text-[color:var(--text-2)]">Illustrative mutual fund category</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="page-shell grid gap-4 py-10 md:grid-cols-3">
        {[
          [ShieldCheck, "Risk-first", "Questionnaire-driven scoring keeps suitability visible before allocation."],
          [Sparkles, "AI-assisted", "Claude generates plain-English portfolio rationale with raw prompts stored."],
          [TrendingUp, "SIP-ready", "Real-time SIP simulation helps investors understand long-term outcomes."]
        ].map(([Icon, title, body]) => (
          <div key={title as string} className="n-card">
            <div className="mb-5 flex size-[42px] items-center justify-center rounded-[var(--radius-ctrl)]" style={{ background: "var(--accent-tint)" }}>
              <Icon className="text-[color:var(--primary)]" size={22} />
            </div>
            <h2 className="section-h text-[color:var(--text)]">{title as string}</h2>
            <p className="mt-2 text-sm leading-6 text-[color:var(--text-2)]">{body as string}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
