import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { scoreRisk } from "@/lib/risk";
import { requireUser } from "@/lib/supabase/server";
import type { RiskResponses } from "@/lib/types";

const requiredKeys: (keyof RiskResponses)[] = ["goal", "dropReaction", "horizon", "familiarity", "incomeStability", "returnExpectation"];

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const body = (await request.json()) as RiskResponses;
  const missing = requiredKeys.filter((key) => !body[key]);
  if (missing.length) {
    return NextResponse.json({ error: `Missing responses: ${missing.join(", ")}` }, { status: 400 });
  }

  const scored = scoreRisk(body);
  const admin = createSupabaseAdminClient();
  const { error: writeError } = await admin.from("risk_profiles").insert({
    user_id: user.id,
    responses: body,
    risk_score: scored.risk_score,
    risk_label: scored.risk_label
  });

  if (writeError) return NextResponse.json({ error: writeError.message }, { status: 400 });
  return NextResponse.json(scored);
}
