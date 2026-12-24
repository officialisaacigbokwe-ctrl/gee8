
"use server";

import { createClient } from "@/lib/supabase/server";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function value(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function requireActiveAccount() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("platform_role,account_status")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !profile) redirect("/admin");

  const staffRoles = [
    "platform_owner",
    "platform_admin",
    "developer",
    "support",
    "analyst",
  ];

  if (
    profile.account_status !== "active" &&
    !staffRoles.includes(profile.platform_role ?? "")
  ) {
    redirect("/admin");
  }

  return { supabase, user };
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireActiveAccount();

  const name = value(formData, "name");

  if (!name || name.length > 200) {
    redirect("/admin/events/new?error=name_required");
  }

  const slug = `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80)}-${crypto.randomUUID().slice(0, 8)}`;

  const guestValue = Number(value(formData, "max_guests") || 2);

  const { data, error } = await supabase
    .from("events")
    .insert({
      created_by: user.id,
      name,
      slug,
      description: value(formData, "description") || null,
      event_date: value(formData, "event_date") || null,
      start_time: value(formData, "start_time") || null,
      end_time: value(formData, "end_time") || null,
      venue: value(formData, "venue") || null,
      max_guests: Number.isFinite(guestValue)
        ? Math.max(0, Math.min(100, guestValue))
        : 2,
      primary_color: value(formData, "primary_color") || "#C85A24",
      secondary_color: value(formData, "secondary_color") || "#202020",
      ticket_color: value(formData, "ticket_color") || "#FFFFFF",
      banner_url: value(formData, "banner_url") || null,
      event_logo_url: value(formData, "event_logo_url") || null,
      organisation_logo_url:
        value(formData, "organisation_logo_url") || null,
      status: "draft",
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Gee8 create event error:", error);
    redirect("/admin/events/new?error=save_failed");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/events");

  redirect(`/admin/events/${data.id}?created=1`);
}

export async function updateEvent(formData: FormData) {
  const id = value(formData, "event_id");

  if (!UUID_PATTERN.test(id)) redirect("/admin/events");

  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    redirect("/admin");
  }

  const name = value(formData, "name");

  if (!name || name.length > 200) {
    redirect(`/admin/events/${id}/edit?error=invalid_name`);
  }

  const guestValue = Number(value(formData, "max_guests") || 0);

  const { error } = await context.supabase
    .from("events")
    .update({
      name,
      description: value(formData, "description") || null,
      event_date: value(formData, "event_date") || null,
      start_time: value(formData, "start_time") || null,
      end_time: value(formData, "end_time") || null,
      venue: value(formData, "venue") || null,
      max_guests: Number.isFinite(guestValue)
        ? Math.max(0, Math.min(100, guestValue))
        : 0,
      primary_color: value(formData, "primary_color") || "#C85A24",
      secondary_color: value(formData, "secondary_color") || "#202020",
      ticket_color: value(formData, "ticket_color") || "#FFFFFF",
      banner_url: value(formData, "banner_url") || null,
      event_logo_url: value(formData, "event_logo_url") || null,
      organisation_logo_url:
        value(formData, "organisation_logo_url") || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("Gee8 update event error:", error);
    redirect(`/admin/events/${id}/edit?error=save_failed`);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${id}`);

  redirect(`/admin/events/${id}?updated=1`);
}

export async function updateEventStatus(formData: FormData) {
  const id = value(formData, "id") || value(formData, "event_id");
  const status = value(formData, "status");

  const allowed = ["draft", "published", "closed", "completed"];

  if (!UUID_PATTERN.test(id) || !allowed.includes(status)) {
    redirect("/admin/events");
  }

  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    redirect("/admin");
  }

  const { error } = await context.supabase
    .from("events")
    .update({
      status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    console.error("Gee8 event status error:", error);
    redirect(`/admin/events/${id}?error=status_failed`);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${id}`);

  redirect(`/admin/events/${id}?status_updated=1`);
}
