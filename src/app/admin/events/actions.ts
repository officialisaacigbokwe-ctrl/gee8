
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function value(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

async function authenticatedClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return { supabase, user };
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await authenticatedClient();

  const name = value(formData, "name");
  if (!name) redirect("/admin/events/new?error=name_required");

  const slug = `${name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${crypto.randomUUID().slice(0, 8)}`;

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
      max_guests: Math.max(
        0,
        Math.min(100, Number(value(formData, "max_guests") || 2))
      ),
      primary_color: value(formData, "primary_color") || "#C85A24",
      secondary_color: value(formData, "secondary_color") || "#202020",
      ticket_color: value(formData, "ticket_color") || "#FFFFFF",
      banner_url: value(formData, "banner_url") || null,
      event_logo_url: value(formData, "event_logo_url") || null,
      organisation_logo_url: value(formData, "organisation_logo_url") || null,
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
  const { supabase } = await authenticatedClient();

  const id = value(formData, "event_id");
  const name = value(formData, "name");

  if (!id || !name) redirect("/admin/events?error=invalid");

  const { error } = await supabase
    .from("events")
    .update({
      name,
      description: value(formData, "description") || null,
      event_date: value(formData, "event_date") || null,
      start_time: value(formData, "start_time") || null,
      end_time: value(formData, "end_time") || null,
      venue: value(formData, "venue") || null,
      max_guests: Math.max(
        0,
        Math.min(100, Number(value(formData, "max_guests") || 0))
      ),
      primary_color: value(formData, "primary_color") || "#C85A24",
      secondary_color: value(formData, "secondary_color") || "#202020",
      ticket_color: value(formData, "ticket_color") || "#FFFFFF",
      banner_url: value(formData, "banner_url") || null,
      event_logo_url: value(formData, "event_logo_url") || null,
      organisation_logo_url: value(formData, "organisation_logo_url") || null,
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
  const { supabase } = await authenticatedClient();

  const id = value(formData, "event_id");
  const status = value(formData, "status");

  const allowed = ["draft", "published", "closed", "completed"];

  if (!id || !allowed.includes(status)) {
    redirect("/admin/events");
  }

  const { error } = await supabase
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
