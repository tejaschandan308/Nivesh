"use client";

import { useState } from "react";
import Link from "next/link";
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
      <form className="n-card space-y-5" onSubmit={submit}>
        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Full name
            <input className="n-input mt-2" name="full_name" required />
          </label>
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Age
            <input className="n-input mt-2" name="age" type="number" min="18" max="100" required />
          </label>
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            City
            <input className="n-input mt-2" name="city" required />
          </label>
          <label className="block text-sm font-semibold text-[color:var(--text)]">
            Occupation
            <select className="n-input mt-2" name="occupation" required>
              <option value="salaried">Salaried</option>
              <option value="self_employed">Self employed</option>
              <option value="student">Student</option>
              <option value="other">Other</option>
            </select>
          </label>
        </div>
        {status ? <p className="rounded-[var(--radius-ctrl)] bg-red-50 px-4 py-3 text-sm text-[color:var(--error)]">{status}</p> : null}
        <div className="flex items-center justify-between gap-3 border-t pt-5" style={{ borderColor: "var(--border)" }}>
          <Link className="btn-outline" href="/">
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
