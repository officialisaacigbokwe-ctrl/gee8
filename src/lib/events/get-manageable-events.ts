import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";

export async function getManageableEvents() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const admin = createAdminClient();

  const { data: profile } = await admin
    .from("profiles")
    .select("platform_role,account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) redirect("/login");

  const isPlatformStaff = [
    "platform_owner",
    "platform_admin",
    "developer",
    "support",
    "analyst",
  ].includes(profile.platform_role);

  if (!isPlatformStaff && profile.account_status !== "active") {
    redirect(`/admin?access=${profile.account_status || "pending"}`);
  }

  const { data: assignments, error: assignmentError } = await admin
    .from("event_admins")
    .select("event_id")
    .eq("user_id", user.id);

  if (assignmentError) {
    throw new Error("Could not load event assignments.");
  }

  const assignedIds = (assignments || []).map((item) => item.event_id);

  let query = admin
    .from("events")
    .select("*")
    .order("created_at", { ascending: false });

  if (assignedIds.length > 0) {
    query = query.or(
      `created_by.eq.${user.id},id.in.(${assignedIds.join(",")})`
    );
  } else {
    query = query.eq("created_by", user.id);
  }

  const { data: events, error } = await query;

  if (error) {
    throw new Error("Could not load your events.");
  }

  return {
    user,
    profile,
    events: events || [],
    isPlatformStaff,
  };
}