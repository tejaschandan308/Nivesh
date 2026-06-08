import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const { user, error } = await requireUser();
  if (!user) return NextResponse.json({ error }, { status: 401 });

  const body = await request.json();
  const admin = createSupabaseAdminClient();
  const { error: writeError } = await admin.from("profiles").upsert(
    {
      id: user.id,
      full_name: String(body.full_name || "").trim(),
      age: Number(body.age),
      city: String(body.city || "").trim(),
      occupation: body.occupation
    },
    { onConflict: "id" }
  );

  if (writeError) return NextResponse.json({ error: writeError.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
