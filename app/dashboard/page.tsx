"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ClipboardList, Home, RefreshCw, TrendingUp } from "lucide-react";
import { AllocationCards } from "@/components/allocation-cards";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { formatInr } from "@/lib/sip";
import { humanizeRiskValue } from "@/lib/risk";
import type { FinancialProfile, InvestmentSimulation, Profile, Recommendation, RiskProfile } from "@/lib/types";

type DashboardSummary = {
  profile: Profile | null;
  financialProfile: FinancialProfile | null;
  riskProfile: RiskProfile | null;
  recommendation: Recommendation | null;
  simulation: InvestmentSimulation | null;
};

function riskBadgeClass(label: string | undefined) {
  if (label === "conservative") return "risk-badge-conservative";
  if (label === "aggressive") return "risk-badge-aggressive";
  return "risk-badge-moderate";
}

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/onboarding/summary");
      const payload = await response.json();
      if (!response.ok) {
        setStatus(payload.error || "Unable to load dashboard");
        return;
      }
      setSummary(payload);
    }
    load();
  }, []);

  async function sendSummary() {
    setEmailStatus("sending");
    const supabase = createSupabaseBrowserClient();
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
        simulation: summary?.simulation
      })
    });

    setEmailStatus(response.ok ? "sent" : "error");
  }

  if (status) {
    return <main className="mx-auto max-w-4xl px-[clamp(16px,4vw,32px)] py-10"><div className="n-card border-red-200 bg-red-50 text-[color:var(--error)]">{status}</div></main>;
  }

  if (!summary) {
    return <main className="mx-auto max-w-4xl px-[clamp(16px,4vw,32px)] py-10 text-[color:var(--text-2)]">Loading dashboard...</main>;
  }

  return (
    <main className="min-h-screen md:grid md:grid-cols-[248px_1fr]">
      <aside className="sticky top-[73px] hidden h-[calc(100vh-73px)] border-r bg-white md:block" style={{ borderColor: "var(--border)" }}>
        <div className="p-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="font-accent flex size-7 items-center justify-center rounded-lg text-[17px] text-white" style={{ background: "var(--primary)" }}>N</span>
            <span className="font-accent text-xl text-[color:var(--text)]">Nivesh</span>
          </Link>
          <nav className="mt-8 space-y-2">
            {[
              [Home, "Overview"],
              [BarChart3, "Allocation"],
              [ClipboardList, "Audit trail"]
            ].map(([Icon, label], index) => (
              <a
                key={label as string}
                className="flex min-h-11 items-center gap-3 rounded-[var(--radius-ctrl)] px-3 text-sm font-semibold"
                href={index === 0 ? "#overview" : index === 1 ? "#allocation" : "#audit"}
                style={{
                  background: index === 0 ? "var(--accent-tint)" : "transparent",
                  color: index === 0 ? "var(--primary)" : "var(--text-2)"
                }}
              >
                <Icon size={18} />
                {label as string}
              </a>
            ))}
          </nav>
        </div>
      </aside>

      <div>
        <div className="border-b bg-white px-[clamp(16px,4vw,32px)] py-4 md:hidden" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center justify-between gap-3">
            <span className="font-accent text-xl text-[color:var(--text)]">Dashboard</span>
            {summary.riskProfile?.risk_label ? (
              <span className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${riskBadgeClass(summary.riskProfile.risk_label)}`}>
                {summary.riskProfile.risk_label}
              </span>
            ) : null}
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {["Overview", "Allocation", "Audit"].map((label) => (
              <span key={label} className="shrink-0 rounded-full border px-4 py-2 text-sm font-semibold text-[color:var(--primary)]" style={{ background: "var(--accent-tint)", borderColor: "var(--card-border)" }}>
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="mx-auto max-w-[900px] px-[clamp(24px,4vw,40px)] py-10">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="page-h text-[color:var(--text)]">Dashboard</h1>
              <p className="lead mt-2">Your onboarding summary and recommendation audit trail.</p>
            </div>
            <Link className="btn-outline" href="/onboarding/profile">
              <RefreshCw size={16} />
              Update onboarding
            </Link>
          </div>

          <section id="overview" className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
            <div className="n-card">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="label">Risk label</p>
                  <h2 className="section-h mt-2 capitalize text-[color:var(--text)]">{summary.riskProfile?.risk_label || "Pending"}</h2>
                </div>
                {summary.riskProfile?.risk_label ? (
                  <span className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${riskBadgeClass(summary.riskProfile.risk_label)}`}>
                    {summary.riskProfile.risk_label}
                  </span>
                ) : null}
              </div>
              <p className="mt-6 text-4xl font-semibold text-[color:var(--primary)]">
                {summary.riskProfile?.risk_score ? `${summary.riskProfile.risk_score}/100` : "Pending"}
              </p>
              <p className="mt-2 text-sm text-[color:var(--text-2)]">Risk score</p>
            </div>

            <div className="n-card">
              <div className="flex items-center gap-3">
                <span className="flex size-[42px] items-center justify-center rounded-[var(--radius-ctrl)]" style={{ background: "var(--accent-tint)", color: "var(--primary)" }}>
                  <TrendingUp size={20} />
                </span>
                <div>
                  <p className="label">SIP summary</p>
                  <p className="mt-1 text-lg font-semibold text-[color:var(--text)]">
                    {summary.simulation ? `${formatInr(summary.simulation.monthly_amount)} / month` : "Pending"}
                  </p>
                </div>
              </div>
              {summary.simulation ? (
                <div className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-[color:var(--text-2)]">Horizon</span>
                    <span className="font-semibold text-[color:var(--text)]">{summary.simulation.horizon_years} years</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-[color:var(--text-2)]">Projected corpus</span>
                    <span className="font-semibold text-[color:var(--text)]">{formatInr(summary.simulation.projected_corpus)}</span>
                  </div>
                  <button className="btn-outline mt-3 w-full" disabled={emailStatus === "sending" || emailStatus === "sent"} onClick={sendSummary}>
                    {emailStatus === "sent" ? "Summary sent ✓" : emailStatus === "sending" ? "Sending..." : "Email me this summary"}
                  </button>
                  {emailStatus === "error" ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">Couldn&apos;t send email. Try again.</p> : null}
                </div>
              ) : null}
            </div>
          </section>

          {summary.recommendation?.allocation ? (
            <section id="allocation" className="mt-8">
              <h2 className="section-h mb-4 text-[color:var(--text)]">Allocation breakdown</h2>
              <AllocationCards allocation={summary.recommendation.allocation} />
            </section>
          ) : null}

          <section id="audit" className="n-card mt-8">
            <h2 className="section-h text-[color:var(--text)]">Recommendation Audit</h2>
            {summary.recommendation && summary.riskProfile ? (
              <div className="mt-6 space-y-6 text-sm leading-6 text-[color:var(--text-2)]">
                <div className="relative pl-8">
                  <span className="absolute left-0 top-1 size-3 rounded-full bg-[color:var(--primary)]" />
                  <span className="absolute bottom-[-26px] left-[5px] top-5 w-px bg-[color:var(--border)]" />
                  <p className="font-semibold text-[color:var(--text)]">Recommendation generated</p>
                  <p>{summary.recommendation.created_at ? new Date(summary.recommendation.created_at).toLocaleString() : "Not available"}</p>
                </div>
                <div className="relative pl-8">
                  <span className="absolute left-0 top-1 size-3 rounded-full bg-[color:var(--accent)]" />
                  <span className="absolute bottom-[-26px] left-[5px] top-5 w-px bg-[color:var(--border)]" />
                  <p className="font-semibold text-[color:var(--text)]">Risk inputs used</p>
                  <ul className="mt-3 grid gap-2 md:grid-cols-2">
                    {Object.entries(summary.riskProfile.responses).map(([key, value]) => (
                      <li key={key} className="rounded-[var(--radius-ctrl)] p-3" style={{ background: "var(--bg)" }}>
                        <span className="font-semibold capitalize text-[color:var(--text)]">{key.replace(/([A-Z])/g, " $1")}</span>: {humanizeRiskValue(String(value))}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative pl-8">
                  <span className="absolute left-0 top-1 size-3 rounded-full bg-[color:var(--success)]" />
                  <p className="font-semibold text-[color:var(--text)]">Recommendation output</p>
                  <p className="mt-2 rounded-[var(--radius-ctrl)] p-4" style={{ background: "var(--bg)" }}>{summary.recommendation.suitability_summary}</p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-[color:var(--text-2)]">Complete onboarding to generate an audit trail.</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
