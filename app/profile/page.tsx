"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { RiskLabel } from "@/lib/types";

type ProfileRow = {
  full_name: string | null;
};

type StatusState = {
  profile: boolean;
  financial: boolean;
  risk: boolean;
  recommendation: boolean;
  simulation: boolean;
};

type Step = {
  key: keyof StatusState;
  label: string;
  href: string;
};

const steps: Step[] = [
  { key: "profile", label: "Profile", href: "/onboarding/profile" },
  { key: "financial", label: "Financial profile", href: "/onboarding/financial" },
  { key: "risk", label: "Risk assessment", href: "/onboarding/risk" },
  { key: "recommendation", label: "Recommendation", href: "/onboarding/recommendation" },
  { key: "simulation", label: "Simulation", href: "/onboarding/simulate" }
];

const riskBadgeClasses: Record<RiskLabel, string> = {
  conservative: "bg-blue-50 text-blue-700 ring-blue-200",
  moderate: "bg-leaf-50 text-leaf-700 ring-leaf-100",
  aggressive: "bg-amber-50 text-amber-700 ring-amber-200"
};

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export default function ProfilePage() {
  const router = useRouter();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [riskLabel, setRiskLabel] = useState<RiskLabel | null>(null);
  const [status, setStatus] = useState<StatusState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      const {
        data: { user: currentUser }
      } = await supabase.auth.getUser();

      if (!currentUser) {
        router.replace("/login");
        return;
      }

      const [profileResult, financialResult, riskResult, recommendationResult, simulationResult] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", currentUser.id).maybeSingle(),
        supabase.from("financial_profiles").select("id").eq("user_id", currentUser.id).limit(1).maybeSingle(),
        supabase.from("risk_profiles").select("id,risk_label").eq("user_id", currentUser.id).limit(1).maybeSingle(),
        supabase.from("recommendations").select("id").eq("user_id", currentUser.id).limit(1).maybeSingle(),
        supabase.from("investment_simulations").select("id").eq("user_id", currentUser.id).limit(1).maybeSingle()
      ]);

      if (!active) return;

      const firstError = [profileResult.error, financialResult.error, riskResult.error, recommendationResult.error, simulationResult.error].find(Boolean);
      if (firstError) {
        setError(firstError.message);
      }

      setUser(currentUser);
      setProfile(profileResult.data);
      setRiskLabel((riskResult.data?.risk_label as RiskLabel | undefined) ?? null);
      setStatus({
        profile: Boolean(profileResult.data),
        financial: Boolean(financialResult.data),
        risk: Boolean(riskResult.data),
        recommendation: Boolean(recommendationResult.data),
        simulation: Boolean(simulationResult.data)
      });
      setLoading(false);
    }

    load();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        router.replace("/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, supabase]);

  async function logOut() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  const onboardingComplete = status ? steps.every((step) => status[step.key]) : false;
  const nextStep = status ? steps.find((step) => !status[step.key]) : null;
  const fullName = profile?.full_name?.trim() || "Profile not completed";
  const email = user?.email || "";

  if (loading) {
    return <main className="mx-auto max-w-4xl px-4 py-10 text-slate-600">Loading profile...</main>;
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-[0.12em] text-leaf-700">Your profile</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-950">{fullName}</h1>
        <p className="mt-2 text-slate-600">{email}</p>
      </div>

      {error ? <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div> : null}

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">Your Onboarding Status</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Track the records Nivesh has saved for your account.</p>
          </div>
          {onboardingComplete && riskLabel ? (
            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold capitalize ring-1 ${riskBadgeClasses[riskLabel]}`}>
              {titleCase(riskLabel)}
            </span>
          ) : null}
        </div>

        <div className="mt-6 grid gap-3">
          {steps.map((step) => {
            const complete = Boolean(status?.[step.key]);
            return (
              <div key={step.key} className="flex items-center justify-between rounded-md border border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className={complete ? "text-leaf-600" : "text-slate-300"} size={20} />
                  <span className="font-medium text-slate-800">{step.label}</span>
                </div>
                <span className={complete ? "text-sm font-semibold text-leaf-700" : "text-sm text-slate-500"}>
                  {complete ? "Complete" : "Pending"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          {onboardingComplete ? (
            <Link className="inline-flex rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" href="/dashboard">
              Go to dashboard
            </Link>
          ) : nextStep ? (
            <Link className="inline-flex rounded-md bg-leaf-600 px-5 py-3 font-semibold text-white hover:bg-leaf-700" href={nextStep.href}>
              Continue Onboarding
            </Link>
          ) : null}
        </div>
      </section>

      <section className="mt-8 rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <h2 className="text-xl font-semibold text-slate-950">Account</h2>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Email</p>
            <p className="font-medium text-slate-800">{email}</p>
          </div>
          <button className="inline-flex items-center justify-center gap-2 rounded-md border border-red-200 px-4 py-2 font-semibold text-red-700 hover:bg-red-50" onClick={logOut} type="button">
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </section>
    </main>
  );
}
