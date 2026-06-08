import { NextResponse } from "next/server";
import { generateHorizonWhatIf } from "@/lib/recommendation";
import { getOnboardingSummary } from "@/lib/onboarding-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const { newHorizon } = await request.json();
  const admin = createSupabaseAdminClient();
  const summary = await getOnboardingSummary(admin, user);

  if (!summary.riskProfile) {
    return NextResponse.json({ error: "Complete risk onboarding first." }, { status: 400 });
  }

  const explanation = await generateHorizonWhatIf({
    riskLabel: summary.riskProfile.risk_label,
    currentHorizon: summary.riskProfile.responses.horizon,
    newHorizon: String(newHorizon || "5 years")
  });

  return NextResponse.json({ explanation });
}
