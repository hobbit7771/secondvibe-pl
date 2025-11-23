import { NextResponse } from "next/server";
import { z } from "zod";
import { createServerClientInstance } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations";

async function getSupabaseWithUser() {
  const supabase = createServerClientInstance();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    return { response: NextResponse.json({ message: error.message }, { status: 500 }) } as const;
  }

  if (!user) {
    return { response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) } as const;
  }

  return { supabase, user } as const;
}

const selectColumns = "id, email, name, phone, role, avatar_url";

export async function GET() {
  const auth = await getSupabaseWithUser();
  if ("response" in auth) {
    return auth.response;
  }

  const { supabase, user } = auth;

  const { data: profile, error } = await supabase.from("users").select(selectColumns).eq("id", user.id).maybeSingle();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  if (!profile) {
    const { data: inserted, error: insertError } = await supabase
      .from("users")
      .insert({ id: user.id, email: user.email, name: user.user_metadata?.full_name ?? null })
      .select(selectColumns)
      .single();

    if (insertError) {
      return NextResponse.json({ message: insertError.message }, { status: 500 });
    }

    return NextResponse.json(inserted);
  }

  return NextResponse.json(profile);
}

export async function PUT(request: Request) {
  const auth = await getSupabaseWithUser();
  if ("response" in auth) {
    return auth.response;
  }

  let payload: z.infer<typeof profileSchema>;
  try {
    const body = await request.json();
    payload = profileSchema.parse(body);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: "Invalid profile payload", issues: error.issues }, { status: 400 });
    }
    return NextResponse.json({ message: "Invalid JSON payload" }, { status: 400 });
  }

  const { supabase, user } = auth;

  const { data, error } = await supabase
    .from("users")
    .upsert({ id: user.id, email: user.email, ...payload }, { onConflict: "id" })
    .select(selectColumns)
    .single();

  if (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
