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
        setRecommendation(payload.recommendation || payload);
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
        <div className="n-card text-[color:var(--text-2)]">Generating your recommendation...</div>
      ) : status ? (
        <div className="n-card border-red-200 bg-red-50 text-[color:var(--error)]">{status}</div>
      ) : recommendation ? (
        <div className="space-y-6">
          {recommendation.risk_flag ? (
            <div className="warning-banner flex gap-3 text-[#7A4A12]">
              <AlertTriangle className="shrink-0 text-[color:var(--warning)]" size={22} />
              <p className="text-sm leading-6">{recommendation.risk_flag}</p>
            </div>
          ) : null}
          <AllocationCards allocation={recommendation.allocation} />
          <section className="n-card">
            <h2 className="section-h text-[color:var(--text)]">Suitability summary</h2>
            <p className="mt-2 leading-7 text-[color:var(--text-2)]">{recommendation.suitability_summary}</p>
            <p className="mt-3 text-sm font-semibold text-[color:var(--primary)]">Allocation total: {allocationTotal}%</p>
          </section>
          <section className="n-card">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="section-h text-[color:var(--text)]">What if?</h2>
                <p className="mt-1 text-sm text-[color:var(--text-2)]">Change the horizon to see a lightweight suitability explanation.</p>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-[color:var(--text)]">
                <input className="size-4 accent-[var(--primary)]" type="checkbox" checked={whatIfOpen} onChange={(event) => setWhatIfOpen(event.target.checked)} />
                Enable
              </label>
            </div>
            {whatIfOpen ? (
              <div className="mt-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {horizons.map((item) => (
                    <button
                      key={item}
                      className="focus-ring min-h-11 rounded-[var(--radius-ctrl)] border px-3 py-2 text-sm font-semibold"
                      style={{
                        borderColor: horizon === item ? "var(--primary)" : "var(--border-input)",
                        background: horizon === item ? "var(--accent-tint)" : "var(--surface)",
                        color: horizon === item ? "var(--primary)" : "var(--text)"
                      }}
                      onClick={() => setHorizon(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="mt-4 rounded-[var(--radius-ctrl)] p-4 text-sm leading-6 text-[color:var(--text-2)]" style={{ background: "var(--bg)" }}>
                  {whatIfLoading ? (
                    <span className="inline-flex items-center gap-2"><RefreshCw className="animate-spin" size={16} /> Updating...</span>
                  ) : (
                    whatIf || "Choose a horizon to update the explanation."
                  )}
                </div>
              </div>
            ) : null}
          </section>
          <div className="flex items-center justify-between gap-3">
            <Link className="btn-outline" href="/onboarding/risk">
              Back
            </Link>
            <Link className="btn-primary" href="/onboarding/simulate">
            Continue to SIP simulation
            </Link>
          </div>
        </div>
      ) : null}
    </OnboardingShell>
  );
}
