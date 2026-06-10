"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { OnboardingShell } from "@/components/onboarding-shell";

const investmentOptions = [
  ["none", "None"],
  ["fd", "Fixed deposits"],
  ["stocks", "Stocks"],
  ["mutual_funds", "Mutual funds"],
  ["gold", "Gold"]
];

export default function FinancialPage() {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const form = new FormData(event.currentTarget);
    const existingInvestments = form.getAll("existing_investments").map(String);
    const response = await fetch("/api/financial", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        income_range: form.get("income_range"),
        monthly_surplus: Number(form.get("monthly_surplus")),
        existing_investments: existingInvestments.length ? existingInvestments : ["none"],
        dependents: Number(form.get("dependents"))
      })
    });

    if (!response.ok) {
      const payload = await response.json();
      setStatus(payload.error || "Unable to save financial profile");
      return;
    }

    router.push("/onboarding/risk");
  }

  return (
    <OnboardingShell current={2} title="Map your finances" subtitle="Use approximate values. You can refine them later.">
      <form className="n-card space-y-5" onSubmit={submit}>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Annual income range
            <select className="n-input mt-2" name="income_range" required>
              <option value="under_3L">Under 3L</option>
              <option value="3L_7L">3L - 7L</option>
              <option value="7L_15L">7L - 15L</option>
              <option value="above_15L">Above 15L</option>
            </select>
          </label>
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Monthly surplus
            <input className="n-input mt-2" name="monthly_surplus" type="number" min="500" step="500" required />
          </label>
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Dependents
            <input className="n-input mt-2" name="dependents" type="number" min="0" max="20" required />
          </label>
        </div>
        <fieldset>
          <legend className="text-sm font-semibold text-[color:var(--text)]">Existing investments</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {investmentOptions.map(([value, label]) => (
              <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium text-[color:var(--text)]" style={{ borderColor: "var(--border)" }}>
                <input className="size-4 accent-[color:var(--primary)]" type="checkbox" name="existing_investments" value={value} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {status ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">{status}</p> : null}
        <div className="flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
          <Link className="btn-outline" href="/onboarding/profile">
            Back
          </Link>
          <button className="btn-primary" type="submit">
            Continue
          </button>
        </div>
      </form>
    </OnboardingShell>
  );
}
