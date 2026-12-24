
import { createClient } from "@/lib/supabase/server";

const PLATFORM_ROLES = [
  "platform_owner",
  "platform_admin",
  "developer",
  "support",
  "analyst",
];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getEventAdminContext(eventId: string) {
  if (!UUID_PATTERN.test(eventId)) {
    return {
      ok: false as const,
      status: "invalid",
      message: "Invalid event.",
    };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      ok: false as const,
      status: "unauthenticated",
      message: "Please sign in again.",
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, platform_role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    return {
      ok: false as const,
      status: "profile_error",
      message: "Your account profile could not be verified.",
    };
  }

  const isPlatformStaff = PLATFORM_ROLES.includes(
    profile.platform_role ?? ""
  );

  if (profile.account_status !== "active" && !isPlatformStaff) {
    return {
      ok: false as const,
      status: "inactive",
      message: "Your account is not currently active.",
    };
  }

  const { data: authorised, error: accessError } = await supabase.rpc(
    "is_event_admin",
    { target_event: eventId }
  );

  if (accessError || !authorised) {
    return {
      ok: false as const,
      status: "forbidden",
      message: "You do not have permission to manage this event.",
    };
  }

  return {
    ok: true as const,
    supabase,
    user,
    profile,
    isPlatformStaff,
  };
}
