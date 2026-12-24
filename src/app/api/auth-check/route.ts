
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  return NextResponse.json({
    authenticated: Boolean(data.user),
    userFound: Boolean(data.user?.id),
    error: error?.message ?? null,
    projectReference: process.env.NEXT_PUBLIC_SUPABASE_URL
      ?.match(/^https:\/\/([^.]+)\.supabase\.co$/)?.[1] ?? null,
  });
}
