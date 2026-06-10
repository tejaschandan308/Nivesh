import { NextResponse } from "next/server";
import { sendSummaryEmail } from "@/lib/email";
import { getOnboardingSummary } from "@/lib/onboarding-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";
import type { InvestmentSimulation } from "@/lib/types";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const body = await request.json();
  const admin = createSupabaseAdminClient();
  const { data: riskProfile, error: riskError } = await admin
    .from("risk_profiles")
    .select("id")
    .eq("user_id", user.id)
    .single();

  if (riskError || !riskProfile) {
    return NextResponse.json(
      { error: "Please complete the risk assessment before simulating." },
      { status: 400 }
    );
  }

  const { data, error: writeError } = await admin
    .from("investment_simulations")
    .insert({
      user_id: user.id,
      monthly_amount: Number(body.monthly_amount),
      horizon_years: Number(body.horizon_years),
      projected_corpus: Number(body.projected_corpus),
      fund_category: String(body.fund_category || "Suggested mutual fund allocation"),
      status: "confirmed"
    })
    .select("*")
    .single();

  if (writeError) return NextResponse.json({ error: writeError.message }, { status: 400 });

  const summary = await getOnboardingSummary(admin, user);
  let emailStatus: unknown = null;
  if (user.email && summary.riskProfile && summary.recommendation) {
    emailStatus = await sendSummaryEmail({
      to: user.email,
      riskProfile: summary.riskProfile,
      recommendation: summary.recommendation,
      simulation: data as InvestmentSimulation
    });
  }

  return NextResponse.json({ simulation: data, emailStatus });
}
