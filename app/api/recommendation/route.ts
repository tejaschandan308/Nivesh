import { NextResponse } from "next/server";
import { generateRecommendation } from "@/lib/recommendation";
import { getOnboardingSummary } from "@/lib/onboarding-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const { horizon = "5 years" } = await request.json();
  const admin = createSupabaseAdminClient();

  const existing = await admin
    .from("recommendations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (!existing.error && existing.data) {
    return NextResponse.json(existing.data);
  }

  const summary = await getOnboardingSummary(admin, user);

  if (!summary.profile || !summary.financialProfile || !summary.riskProfile) {
    return NextResponse.json({ error: "Complete profile, financial, and risk onboarding first." }, { status: 400 });
  }

  const recommendation = await generateRecommendation({
    profile: summary.profile,
    financialProfile: summary.financialProfile,
    riskProfile: summary.riskProfile,
    horizon
  });

  const { data, error: writeError } = await admin
    .from("recommendations")
    .insert({
      user_id: user.id,
      allocation: recommendation.allocation,
      suitability_summary: recommendation.suitability_summary,
      risk_flag: recommendation.risk_flag,
      raw_prompt: recommendation.raw_prompt,
      raw_response: recommendation.raw_response
    })
    .select("*")
    .single();

  if (writeError) return NextResponse.json({ error: writeError.message }, { status: 400 });
  return NextResponse.json(data);
}
