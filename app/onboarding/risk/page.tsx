"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, CircleDollarSign } from "lucide-react";
import { OnboardingShell } from "@/components/onboarding-shell";
import { riskQuestions } from "@/lib/risk";
import type { RiskResponses } from "@/lib/types";

type Result = {
  risk_score: number;
  risk_label: string;
  explanation: string;
  mismatch: boolean;
};

export default function RiskPage() {
  const router = useRouter();
  const [responses, setResponses] = useState<Partial<RiskResponses>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [acknowledged, setAcknowledged] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const response = await fetch("/api/risk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(responses)
    });

    const payload = await response.json();
    if (!response.ok) {
      setStatus(payload.error || "Unable to save risk profile");
      return;
    }

    setResult(payload);
  }

  function canProceed() {
    if (!result) return false;
    return !result.mismatch || acknowledged;
  }

  return (
    <OnboardingShell current={3} title="Understand your risk comfort" subtitle="Answer all six questions so Nivesh can compute a suitability score.">
      <form className="n-card space-y-6" onSubmit={submit}>
        {riskQuestions.map((question, index) => (
          <fieldset key={question.id} className="border-b pb-6 last:border-b-0 last:pb-0" style={{ borderColor: "var(--border)" }}>
            <legend className="text-base font-semibold text-[color:var(--text)]">
              {index + 1}. {question.prompt}
            </legend>
            <div className="mt-3 grid gap-3">
              {question.options.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-center gap-4 rounded-[var(--radius-ctrl)] border-[1.5px] p-4 text-sm transition"
                  style={{
                    background: responses[question.id] === option.value ? "var(--accent-tint)" : "var(--surface)",
                    borderColor: responses[question.id] === option.value ? "var(--primary)" : "var(--border)",
                    color: "var(--text)"
                  }}
                >
                  <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[9px]" style={{ background: "var(--accent-tint)", color: "var(--primary)" }}>
                    <CircleDollarSign size={18} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">{option.label}</span>
                    <span className="block text-[13.5px] text-[color:var(--text-2)]">Choose this if it best matches your comfort.</span>
                  </span>
                  <input
                    className="size-4 accent-[var(--primary)]"
                    type="radio"
                    name={question.id}
                    value={option.value}
                    checked={responses[question.id] === option.value}
                    onChange={() => setResponses((current) => ({ ...current, [question.id]: option.value }))}
                    required
                  />
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        {status ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">{status}</p> : null}
        <div className="flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
          <Link className="btn-outline" href="/onboarding/financial">
            Back
          </Link>
          <button className="btn-primary" type="submit">
            Calculate risk profile
          </button>
        </div>
      </form>

      {result ? (
        <section className="n-card mt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="label">Your risk profile</p>
              <h2 className="section-h mt-1 capitalize text-[color:var(--text)]">{result.risk_label}</h2>
            </div>
            <span className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: "var(--primary)" }}>{result.risk_score}/100</span>
          </div>
          <p className="mt-4 leading-7 text-[color:var(--text-2)]">{result.explanation}</p>
          {result.mismatch ? (
            <div className="warning-banner mt-5">
              <div className="flex gap-3">
                <AlertTriangle className="shrink-0 text-[color:var(--warning)]" size={22} />
                <div>
                  <h3 className="font-semibold text-[#7A4A12]">Suitability mismatch</h3>
                  <p className="mt-1 text-sm leading-6 text-[#7A4A12]">
                    You selected a long horizon but your profile is conservative. A longer horizon can support more growth assets, but only if you can tolerate temporary losses.
                  </p>
                  <label className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#7A4A12]">
                    <input className="size-4 accent-[var(--warning)]" type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />
                    I understand this tradeoff.
                  </label>
                </div>
              </div>
            </div>
          ) : null}
          <button
            className="btn-primary mt-5"
            disabled={!canProceed()}
            onClick={() => router.push("/onboarding/recommendation")}
          >
            Continue to recommendation
          </button>
        </section>
      ) : null}
    </OnboardingShell>
  );
}
