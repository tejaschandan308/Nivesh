"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AllocationCards } from "@/components/allocation-cards";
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

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [status, setStatus] = useState<string | null>(null);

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

  if (status) {
    return <main className="mx-auto max-w-4xl px-4 py-10"><div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">{status}</div></main>;
  }

  if (!summary) {
    return <main className="mx-auto max-w-4xl px-4 py-10 text-slate-600">Loading dashboard...</main>;
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-950">Dashboard</h1>
          <p className="mt-2 text-slate-600">Your onboarding summary and recommendation audit trail.</p>
        </div>
        <Link className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white" href="/onboarding/profile">
          Update onboarding
        </Link>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Risk label</p>
          <p className="mt-2 text-2xl font-semibold capitalize">{summary.riskProfile?.risk_label || "Pending"}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Risk score</p>
          <p className="mt-2 text-2xl font-semibold">{summary.riskProfile?.risk_score ? `${summary.riskProfile.risk_score}/100` : "Pending"}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">SIP summary</p>
          <p className="mt-2 text-lg font-semibold">
            {summary.simulation ? `${formatInr(summary.simulation.monthly_amount)} / month` : "Pending"}
          </p>
        </div>
      </section>

      {summary.recommendation?.allocation ? (
        <section className="mt-8">
          <h2 className="mb-4 text-xl font-semibold text-slate-950">Allocation breakdown</h2>
          <AllocationCards allocation={summary.recommendation.allocation} />
        </section>
      ) : null}

      {summary.simulation ? (
        <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="text-xl font-semibold text-slate-950">Simulated SIP</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Monthly amount</p>
              <p className="font-semibold">{formatInr(summary.simulation.monthly_amount)}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Horizon</p>
              <p className="font-semibold">{summary.simulation.horizon_years} years</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Projected corpus</p>
              <p className="font-semibold">{formatInr(summary.simulation.projected_corpus)}</p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-semibold text-slate-950">Recommendation Audit</h2>
        {summary.recommendation && summary.riskProfile ? (
          <div className="mt-4 space-y-4 text-sm leading-6 text-slate-700">
            <p><span className="font-semibold">Timestamp:</span> {summary.recommendation.created_at ? new Date(summary.recommendation.created_at).toLocaleString() : "Not available"}</p>
            <div>
              <p className="font-semibold">Risk inputs used:</p>
              <ul className="mt-2 grid gap-2 md:grid-cols-2">
                {Object.entries(summary.riskProfile.responses).map(([key, value]) => (
                  <li key={key} className="rounded-md bg-slate-50 p-3">
                    <span className="capitalize">{key.replace(/([A-Z])/g, " $1")}</span>: {humanizeRiskValue(String(value))}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold">Recommendation output:</p>
              <p className="mt-2 rounded-md bg-slate-50 p-3">{summary.recommendation.suitability_summary}</p>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-slate-600">Complete onboarding to generate an audit trail.</p>
        )}
      </section>
    </main>
  );
}
