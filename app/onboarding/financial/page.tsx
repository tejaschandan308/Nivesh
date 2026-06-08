"use client";

import { useState } from "react";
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
      <form className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-soft" onSubmit={submit}>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Annual income range
            <select className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="income_range" required>
              <option value="under_3L">Under 3L</option>
              <option value="3L_7L">3L - 7L</option>
              <option value="7L_15L">7L - 15L</option>
              <option value="above_15L">Above 15L</option>
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Monthly surplus
            <input className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="monthly_surplus" type="number" min="500" step="500" required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Dependents
            <input className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="dependents" type="number" min="0" max="20" required />
          </label>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-slate-700">Existing investments</legend>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {investmentOptions.map(([value, label]) => (
              <label key={value} className="flex items-center gap-3 rounded-md border border-slate-200 p-3 text-sm text-slate-700">
                <input className="size-4 accent-leaf-600" type="checkbox" name="existing_investments" value={value} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {status ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{status}</p> : null}
        <button className="focus-ring rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" type="submit">
          Save and continue
        </button>
      </form>
    </OnboardingShell>
  );
}
