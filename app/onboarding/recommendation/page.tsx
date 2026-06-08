"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { AllocationCards } from "@/components/allocation-cards";
import { OnboardingShell } from "@/components/onboarding-shell";
import type { Recommendation } from "@/lib/types";

const horizons = ["3 years", "5 years", "7 years", "10 years"];
const initialRecommendationHorizon = "5 years";

export default function RecommendationPage() {
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [whatIfOpen, setWhatIfOpen] = useState(false);
  const [horizon, setHorizon] = useState("5 years");
  const [whatIf, setWhatIf] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [whatIfLoading, setWhatIfLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const response = await fetch("/api/recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ horizon: initialRecommendationHorizon })
      });
      const payload = await response.json();
      if (!response.ok) {
        setStatus(payload.error || "Unable to generate recommendation");
      } else {
        setRecommendation(payload.recommendation);
      }
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    if (!whatIfOpen || !recommendation) return;
    setWhatIfLoading(true);
    const handle = window.setTimeout(async () => {
      const response = await fetch("/api/recommendation/what-if", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newHorizon: horizon })
      });
      const payload = await response.json();
      setWhatIf(response.ok ? payload.explanation : payload.error || "Unable to update scenario");
      setWhatIfLoading(false);
    }, 1000);

    return () => window.clearTimeout(handle);
  }, [horizon, whatIfOpen, recommendation]);

  const allocationTotal = useMemo(() => recommendation?.allocation.reduce((sum, item) => sum + item.percentage, 0) || 0, [recommendation]);

  return (
    <OnboardingShell current={4} title="Review your AI-assisted portfolio" subtitle="The recommendation is stored with the prompt and response for auditability.">
      {loading ? (
        <div className="rounded-lg border border-slate-200 bg-white p-6 text-slate-600 shadow-soft">Generating your recommendation...</div>
      ) : status ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">{status}</div>
      ) : recommendation ? (
        <div className="space-y-6">
          {recommendation.risk_flag ? (
            <div className="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
              <AlertTriangle className="shrink-0" size={22} />
              <p className="text-sm leading-6">{recommendation.risk_flag}</p>
            </div>
          ) : null}
          <AllocationCards allocation={recommendation.allocation} />
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-950">Suitability summary</h2>
            <p className="mt-2 leading-7 text-slate-700">{recommendation.suitability_summary}</p>
            <p className="mt-3 text-sm text-slate-500">Allocation total: {allocationTotal}%</p>
          </section>
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-950">What if?</h2>
                <p className="mt-1 text-sm text-slate-600">Change the horizon to see a lightweight suitability explanation.</p>
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <input className="size-4 accent-leaf-600" type="checkbox" checked={whatIfOpen} onChange={(event) => setWhatIfOpen(event.target.checked)} />
                Enable
              </label>
            </div>
            {whatIfOpen ? (
              <div className="mt-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {horizons.map((item) => (
                    <button
                      key={item}
                      className={`focus-ring rounded-md border px-3 py-2 text-sm font-medium ${
                        horizon === item ? "border-leaf-600 bg-leaf-50 text-leaf-700" : "border-slate-300 text-slate-700"
                      }`}
                      onClick={() => setHorizon(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {whatIfLoading ? (
                    <span className="inline-flex items-center gap-2"><RefreshCw className="animate-spin" size={16} /> Updating...</span>
                  ) : (
                    whatIf || "Choose a horizon to update the explanation."
                  )}
                </div>
              </div>
            ) : null}
          </section>
          <Link className="inline-flex rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" href="/onboarding/simulate">
            Continue to SIP simulation
          </Link>
        </div>
      ) : null}
    </OnboardingShell>
  );
}
