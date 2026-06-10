"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OnboardingShell } from "@/components/onboarding-shell";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ASSUMED_ANNUAL_RETURN, calculateSipCorpus, formatInr } from "@/lib/sip";

type Summary = {
  financialProfile?: { monthly_surplus: number };
  riskProfile?: { responses: { horizon: string } };
  recommendation?: { allocation: { category: string; percentage: number }[] };
};

export default function SimulatePage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [monthlyAmount, setMonthlyAmount] = useState(10000);
  const [horizonYears, setHorizonYears] = useState(5);
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    let redirectHandle: number | undefined;

    async function load() {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data: riskProfile, error } = await supabase
        .from("risk_profiles")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (error || !riskProfile) {
        setStatus("Please complete your risk assessment first.");
        redirectHandle = window.setTimeout(() => router.replace("/onboarding/risk"), 1200);
        return;
      }

      const response = await fetch("/api/onboarding/summary");
      const payload = await response.json();
      if (response.ok) {
        setSummary(payload);
        if (payload.financialProfile?.monthly_surplus) setMonthlyAmount(payload.financialProfile.monthly_surplus);
      }
    }
    load();

    return () => {
      if (redirectHandle) window.clearTimeout(redirectHandle);
    };
  }, [router, supabase]);

  const projectedCorpus = useMemo(() => calculateSipCorpus(monthlyAmount, horizonYears), [monthlyAmount, horizonYears]);
  const fundCategory = summary?.recommendation?.allocation?.[0]?.category || "Suggested mutual fund allocation";

  async function confirm() {
    setStatus(null);
    const response = await fetch("/api/simulation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monthly_amount: monthlyAmount,
        horizon_years: horizonYears,
        projected_corpus: projectedCorpus,
        fund_category: fundCategory
      })
    });
    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error || "Unable to confirm simulation");
      return;
    }
    setConfirmed(true);
  }

  async function sendSummary() {
    setEmailStatus("sending");
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (!user?.email) {
      setEmailStatus("error");
      return;
    }

    const response = await fetch("/api/send-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        simulation: {
          monthly_amount: monthlyAmount,
          horizon_years: horizonYears,
          projected_corpus: projectedCorpus,
          fund_category: fundCategory
        }
      })
    });

    setEmailStatus(response.ok ? "sent" : "error");
  }

  return (
    <OnboardingShell current={5} title="Simulate your SIP" subtitle="Adjust the amount and horizon to see the projected corpus in real time.">
      <div className="n-card space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Monthly amount
            <input
              className="n-input mt-2"
              type="number"
              min="500"
              step="500"
              value={monthlyAmount}
              onChange={(event) => setMonthlyAmount(Number(event.target.value))}
            />
            <input className="mt-3 w-full accent-[var(--primary)]" type="range" min="500" max="100000" step="500" value={monthlyAmount} onChange={(event) => setMonthlyAmount(Number(event.target.value))} />
          </label>
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Horizon in years
            <input
              className="n-input mt-2"
              type="number"
              min="1"
              max="30"
              value={horizonYears}
              onChange={(event) => setHorizonYears(Number(event.target.value))}
            />
            <input className="mt-3 w-full accent-[var(--primary)]" type="range" min="1" max="30" value={horizonYears} onChange={(event) => setHorizonYears(Number(event.target.value))} />
          </label>
        </div>
        <div className="rounded-[var(--radius-card)] p-5" style={{ background: "var(--accent-tint)" }}>
          <p className="label">Projected corpus</p>
          <p className="mt-1 text-3xl font-semibold text-[color:var(--text)]">{formatInr(projectedCorpus)}</p>
          <p className="mt-2 text-sm text-[color:var(--text-2)]">Assumed annual return rate: {ASSUMED_ANNUAL_RETURN}%</p>
        </div>
        <p className="warning-banner text-sm leading-6 text-[#7A4A12]">
          This is a simulation only. Not investment advice. Past performance is not indicative of future returns.
        </p>
        {status ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">{status}</p> : null}
        {confirmed ? (
          <>
            <div className="rounded-[var(--radius-card)] border p-5" style={{ background: "var(--accent-tint)", borderColor: "var(--card-border)" }}>
              <h2 className="section-h text-[color:var(--primary)]">Simulation confirmed</h2>
              <p className="mt-2 text-sm leading-6 text-[color:var(--text)]">
                {formatInr(monthlyAmount)} monthly for {horizonYears} years may project to {formatInr(projectedCorpus)} under the stated assumption.
              </p>
              <Link className="btn-primary mt-4" href="/dashboard">
                Go to dashboard
              </Link>
            </div>
            <button className="btn-outline w-full" disabled={emailStatus === "sending" || emailStatus === "sent"} onClick={sendSummary}>
              {emailStatus === "sent" ? "Summary sent ✓" : emailStatus === "sending" ? "Sending..." : "Email me this summary"}
            </button>
            {emailStatus === "error" ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">Couldn&apos;t send email. Try again.</p> : null}
          </>
        ) : (
          <div className="flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
            <Link className="btn-outline" href="/onboarding/recommendation">
              Back
            </Link>
            <button className="btn-primary" onClick={confirm}>
              Confirm Simulation
            </button>
          </div>
        )}
      </div>
    </OnboardingShell>
  );
}
