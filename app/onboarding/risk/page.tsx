"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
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
      <form className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-soft" onSubmit={submit}>
        {riskQuestions.map((question, index) => (
          <fieldset key={question.id} className="border-b border-slate-100 pb-5 last:border-b-0">
            <legend className="text-base font-semibold text-slate-950">
              {index + 1}. {question.prompt}
            </legend>
            <div className="mt-3 grid gap-3">
              {question.options.map((option) => (
                <label key={option.value} className="flex cursor-pointer items-center gap-3 rounded-md border border-slate-200 p-3 text-sm text-slate-700 hover:bg-slate-50">
                  <input
                    className="size-4 accent-leaf-600"
                    type="radio"
                    name={question.id}
                    value={option.value}
                    checked={responses[question.id] === option.value}
                    onChange={() => setResponses((current) => ({ ...current, [question.id]: option.value }))}
                    required
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        {status ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{status}</p> : null}
        <button className="focus-ring rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" type="submit">
          Calculate risk profile
        </button>
      </form>

      {result ? (
        <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">Your risk profile</p>
              <h2 className="text-2xl font-semibold capitalize text-slate-950">{result.risk_label}</h2>
            </div>
            <span className="rounded-full bg-leaf-100 px-4 py-2 text-sm font-semibold text-leaf-700">{result.risk_score}/100</span>
          </div>
          <p className="mt-4 leading-7 text-slate-700">{result.explanation}</p>
          {result.mismatch ? (
            <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <div className="flex gap-3">
                <AlertTriangle className="shrink-0 text-amber-700" size={22} />
                <div>
                  <h3 className="font-semibold text-amber-900">Suitability mismatch</h3>
                  <p className="mt-1 text-sm leading-6 text-amber-900">
                    You selected a long horizon but your profile is conservative. A longer horizon can support more growth assets, but only if you can tolerate temporary losses.
                  </p>
                  <label className="mt-3 flex items-center gap-2 text-sm font-medium text-amber-950">
                    <input className="size-4 accent-amber-700" type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />
                    I understand this tradeoff.
                  </label>
                </div>
              </div>
            </div>
          ) : null}
          <button
            className="focus-ring mt-5 rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700 disabled:cursor-not-allowed disabled:bg-slate-300"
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
