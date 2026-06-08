"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OnboardingShell } from "@/components/onboarding-shell";

export default function ProfilePage() {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: form.get("full_name"),
        age: Number(form.get("age")),
        city: form.get("city"),
        occupation: form.get("occupation")
      })
    });

    if (!response.ok) {
      const payload = await response.json();
      setStatus(payload.error || "Unable to save profile");
      return;
    }

    router.push("/onboarding/financial");
  }

  return (
    <OnboardingShell current={1} title="Tell us the basics" subtitle="This helps tune recommendations to your life stage and earning context.">
      <form className="space-y-5 rounded-lg border border-slate-200 bg-white p-6 shadow-soft" onSubmit={submit}>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Full name
            <input className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="full_name" required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Age
            <input className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="age" type="number" min="18" max="100" required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            City
            <input className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="city" required />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Occupation
            <select className="focus-ring mt-2 w-full rounded-md border border-slate-300 px-3 py-2" name="occupation" required>
              <option value="salaried">Salaried</option>
              <option value="self_employed">Self employed</option>
              <option value="student">Student</option>
              <option value="other">Other</option>
            </select>
          </label>
        </div>
        {status ? <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{status}</p> : null}
        <button className="focus-ring rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" type="submit">
          Save and continue
        </button>
      </form>
    </OnboardingShell>
  );
}
