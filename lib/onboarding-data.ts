import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { FinancialProfile, InvestmentSimulation, Profile, Recommendation, RiskProfile } from "@/lib/types";

export async function getOnboardingSummary(admin: SupabaseClient, user: User) {
  const [profile, financialProfile, riskProfile, recommendation, simulation] = await Promise.all([
    admin.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    admin.from("financial_profiles").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("risk_profiles").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("recommendations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    admin.from("investment_simulations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle()
  ]);

  return {
    profile: profile.data as Profile | null,
    financialProfile: financialProfile.data as FinancialProfile | null,
    riskProfile: riskProfile.data as RiskProfile | null,
    recommendation: recommendation.data as Recommendation | null,
    simulation: simulation.data as InvestmentSimulation | null,
    errors: [profile.error, financialProfile.error, riskProfile.error, recommendation.error, simulation.error].filter(Boolean)
  };
}
