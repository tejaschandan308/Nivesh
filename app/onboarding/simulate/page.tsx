"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { OnboardingShell } from "@/components/onboarding-shell";
import { ASSUMED_ANNUAL_RETURN, calculateSipCorpus, formatInr } from "@/lib/sip";

type Summary = {
  financialProfile?: { monthly_surplus: number };
  riskProfile?: { responses: { horizon: string } };
  recommendation?: { allocation: { category: string; percentage: number }[] };
};

export default function SimulatePage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [monthlyAmount, setMonthlyAmount] = useState(10000);
  const [horizonYears, setHorizonYears] = useState(5);
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/onboarding/summary");
      const payload = await response.json();
      if (response.ok) {
        setSummary(payload);
        if (payload.financialProfile?.monthly_surplus) setMonthlyAmount(payload.financialProfile.monthly_surplus);
      }
    }
    load();
  }, []);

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

  return (
    <OnboardingShell current={5} title="Simulate your SIP" subtitle="Adjust the amount and horizon to see the projected corpus in real time.">
      <div className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Monthly amount
            <input
              className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
              type="number"
              min="500"
              step="500"
              value={monthlyAmount}
              onChange={(event) => setMonthlyAmount(Number(event.target.value))}
            />
            <input className="mt-3 w-full accent-leaf-600" type="range" min="500" max="100000" step="500" value={monthlyAmount} onChange={(event) => setMonthlyAmount(Number(event.target.value))} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Horizon in years
            <input
              className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
              type="number"
              min="1"
              max="30"
              value={horizonYears}
              onChange={(event) => setHorizonYears(Number(event.target.value))}
            />
            <input className="mt-3 w-full accent-leaf-600" type="range" min="1" max="30" value={horizonYears} onChange={(event) => setHorizonYears(Number(event.target.value))} />
          </label>
        </div>
        <div className="rounded-lg bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Projected corpus</p>
          <p className="mt-1 text-3xl font-semibold text-slate-950">{formatInr(projectedCorpus)}</p>
          <p className="mt-2 text-sm text-slate-600">Assumed annual return rate: {ASSUMED_ANNUAL_RETURN}%</p>
        </div>
        <p className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          This is a simulation only. Not investment advice. Past performance is not indicative of future returns.
        </p>
        {status ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{status}</p> : null}
        {confirmed ? (
          <div className="rounded-lg border border-leaf-100 bg-leaf-50 p-5">
            <h2 className="font-semibold text-leaf-900">Simulation confirmed</h2>
            <p className="mt-2 text-sm leading-6 text-leaf-900">
              {formatInr(monthlyAmount)} monthly for {horizonYears} years may project to {formatInr(projectedCorpus)} under the stated assumption.
            </p>
            <Link className="mt-4 inline-flex rounded-md bg-leaf-600 px-4 py-2 font-semibold text-white hover:bg-leaf-700" href="/dashboard">
              Go to dashboard
            </Link>
          </div>
        ) : (
          <button className="focus-ring rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" onClick={confirm}>
            Confirm Simulation
          </button>
        )}
      </div>
    </OnboardingShell>
  );
}
