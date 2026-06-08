import { NextResponse } from "next/server";
import { sendSummaryEmail } from "@/lib/email";
import { getOnboardingSummary } from "@/lib/onboarding-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";

export async function POST() {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });
  if (!user.email) return NextResponse.json({ error: "User email is not available" }, { status: 400 });

  const admin = createSupabaseAdminClient();
  const summary = await getOnboardingSummary(admin, user);
  if (!summary.riskProfile || !summary.recommendation || !summary.simulation) {
    return NextResponse.json({ error: "Complete onboarding before sending the summary." }, { status: 400 });
  }

  const emailStatus = await sendSummaryEmail({
    to: user.email,
    riskProfile: summary.riskProfile,
    recommendation: summary.recommendation,
    simulation: summary.simulation
  });

  return NextResponse.json({ emailStatus });
}
