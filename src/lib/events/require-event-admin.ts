
import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const PLATFORM_STAFF = [
  "platform_owner",
  "platform_admin",
  "developer",
  "support",
  "analyst",
];

export async function requireEventAdmin(eventId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const admin = createAdminClient();

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("id,platform_role,account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) redirect("/login");

  const isPlatformStaff = PLATFORM_STAFF.includes(
    profile.platform_role
  );

  if (
    !isPlatformStaff &&
    profile.account_status !== "active"
  ) {
    redirect(
      `/admin?access=${profile.account_status || "pending"}`
    );
  }

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      eventId
    )
  ) {
    redirect("/admin/events?error=invalid_event");
  }

  if (!isPlatformStaff) {
    const { data: allowed, error } = await supabase.rpc(
      "is_event_admin",
      { target_event: eventId }
    );

    if (error || !allowed) {
      redirect("/admin/events?error=access_denied");
    }
  }

  return {
    supabase,
    user,
    profile,
    admin,
    isPlatformStaff,
  };
}
