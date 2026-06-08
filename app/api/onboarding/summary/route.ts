import { NextResponse } from "next/server";
import { getOnboardingSummary } from "@/lib/onboarding-data";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";

export async function GET() {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const admin = createSupabaseAdminClient();
  const summary = await getOnboardingSummary(admin, user);
  if (summary.errors.length) {
    return NextResponse.json({ error: summary.errors[0]?.message || "Unable to load summary" }, { status: 400 });
  }

  return NextResponse.json(summary);
}
