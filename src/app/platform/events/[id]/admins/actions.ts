"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function requirePlatformOwner() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: role } = await supabase.rpc("current_platform_role");

  if (role !== "platform_owner") {
    redirect("/admin");
  }

  return user;
}

export async function assignEventAdmin(formData: FormData) {
  const owner = await requirePlatformOwner();

  const eventId = String(formData.get("event_id") || "");
  const userId = String(formData.get("user_id") || "");

  if (!eventId || !userId) {
    redirect(`/platform/events/${eventId}/admins?error=missing_fields`);
  }

  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select("id,created_by")
    .eq("id", eventId)
    .maybeSingle();

  if (!event) redirect("/platform");

  if (event.created_by === userId) {
    redirect(`/platform/events/${eventId}/admins?error=creator`);
  }

  const { data: profile } = await admin
    .from("profiles")
    .select("id,account_status")
    .eq("id", userId)
    .maybeSingle();

  if (!profile || profile.account_status !== "active") {
    redirect(`/platform/events/${eventId}/admins?error=inactive`);
  }

  const { data: existing } = await admin
    .from("event_admins")
    .select("event_id")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existing) {
    redirect(`/platform/events/${eventId}/admins?error=already_assigned`);
  }

  const { error } = await admin.from("event_admins").insert({
    event_id: eventId,
    user_id: userId,
  });

  if (error) {
    console.error("Event admin assignment failed:", error);
    redirect(`/platform/events/${eventId}/admins?error=assignment_failed`);
  }

  revalidatePath("/platform");
  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/platform/events/${eventId}/admins`);

  redirect(`/platform/events/${eventId}/admins?success=assigned`);
}

export async function removeEventAdmin(formData: FormData) {
  await requirePlatformOwner();

  const eventId = String(formData.get("event_id") || "");
  const userId = String(formData.get("user_id") || "");

  if (!eventId || !userId) redirect("/platform");

  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select("created_by")
    .eq("id", eventId)
    .maybeSingle();

  if (!event || event.created_by === userId) {
    redirect(`/platform/events/${eventId}/admins?error=cannot_remove`);
  }

  const { error } = await admin
    .from("event_admins")
    .delete()
    .eq("event_id", eventId)
    .eq("user_id", userId);

  if (error) {
    console.error("Event admin removal failed:", error);
    redirect(`/platform/events/${eventId}/admins?error=removal_failed`);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/platform/events/${eventId}/admins`);

  redirect(`/platform/events/${eventId}/admins?success=removed`);
}