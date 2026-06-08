import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const body = await request.json();
  const admin = createSupabaseAdminClient();
  const { error: writeError } = await admin.from("financial_profiles").insert({
    user_id: user.id,
    income_range: body.income_range,
    monthly_surplus: Number(body.monthly_surplus),
    existing_investments: Array.isArray(body.existing_investments) ? body.existing_investments : ["none"],
    dependents: Number(body.dependents)
  });

  if (writeError) return NextResponse.json({ error: writeError.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
