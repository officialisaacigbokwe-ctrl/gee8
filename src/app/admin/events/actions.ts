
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

const IMAGE_FIELDS = [
  { field: "banner_file", column: "banner_url" },
  { field: "event_logo_file", column: "event_logo_url" },
  { field: "organisation_logo_file", column: "organisation_logo_url" },
] as const;

async function requireActiveAccount() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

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

  const isPlatformStaff = staffRoles.includes(profile.platform_role ?? "");

  if (profile.account_status !== "active" && !isPlatformStaff) {
    redirect("/admin");
  }

  if (profile.platform_role !== "event_admin" && !isPlatformStaff) {
    redirect("/admin");
  }

  return { supabase, user };
}

async function uploadEventImages(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  eventId: string,
  formData: FormData
) {
  const updates: Record<string, string> = {};

  for (const item of IMAGE_FIELDS) {
    const file = formData.get(item.field);

    if (!(file instanceof File) || file.size === 0) continue;

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Each image must be 5 MB or smaller.");
    }

    const allowedTypes: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/gif": "gif",
    };

    const extension = allowedTypes[file.type];

    if (!extension) {
      throw new Error("Use a JPG, PNG, WEBP or GIF image.");
    }

    const path =
      `${userId}/${eventId}/${item.column}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from("gee8-event-media")
      .upload(path, file, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Gee8 image upload error:", error);
      throw new Error("An image could not be uploaded. Please try again.");
    }

    const { data } = supabase.storage
      .from("gee8-event-media")
      .getPublicUrl(path);

    updates[item.column] = data.publicUrl;
  }

  return updates;
}

export async function createEvent(formData: FormData) {
  const { supabase, user } = await requireActiveAccount();

  const name = value(formData, "name");

  if (!name || name.length > 200) {
    redirect("/admin/events/new?error=name_required");
  }

  const intent = value(formData, "intent");
  if (intent !== "draft" && intent !== "publish") {
    redirect("/admin/events/new?error=invalid_action");
  }

  const eventStatus = intent === "draft" ? "draft" : "published";
  const slug =
    `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80)}-${crypto.randomUUID().slice(0, 8)}`;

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
      status: eventStatus,
    })
    .select("id")
    .single();

  if (error || !data) {
    console.error("Gee8 create event error:", error);
    redirect("/admin/events/new?error=save_failed");
  }

  try {
    const imageUpdates = await uploadEventImages(
      supabase,
      user.id,
      data.id,
      formData
    );

    if (Object.keys(imageUpdates).length) {
      const { error: imageSaveError } = await supabase
        .from("events")
        .update(imageUpdates)
        .eq("id", data.id);

      if (imageSaveError) {
        throw new Error("Images uploaded but could not be attached to the event.");
      }
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Image upload failed.";

    redirect(
      `/admin/events/${data.id}/edit?error=${encodeURIComponent(message)}`
    );
  }

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath(`/e/${slug}`);

  redirect(`/admin/events/${data.id}?created=1&status=${eventStatus}`);
}

export async function updateEvent(formData: FormData) {
  const id = value(formData, "event_id");

  if (!UUID_PATTERN.test(id)) redirect("/admin/events");

  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/login");
    redirect("/admin");
  }

  const name = value(formData, "name");

  if (!name || name.length > 200) {
    redirect(`/admin/events/${id}/edit?error=invalid_name`);
  }

  const guestValue = Number(value(formData, "max_guests") || 0);

  const update: Record<string, string | number | null> = {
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
    updated_at: new Date().toISOString(),
  };

  try {
    const imageUpdates = await uploadEventImages(
      context.supabase,
      context.user.id,
      id,
      formData
    );

    Object.assign(update, imageUpdates);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Image upload failed.";

    redirect(
      `/admin/events/${id}/edit?error=${encodeURIComponent(message)}`
    );
  }

  const { error } = await context.supabase
    .from("events")
    .update(update)
    .eq("id", id);

  if (error) {
    console.error("Gee8 update event error:", error);
    redirect(`/admin/events/${id}/edit?error=save_failed`);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${id}`);
  revalidatePath("/events");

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
    if (context.status === "unauthenticated") redirect("/login");
    redirect("/admin");
  }

  const { data: event } = await context.supabase
    .from("events")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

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
  revalidatePath("/events");

  if (event?.slug) {
    revalidatePath(`/e/${event.slug}`);
  }

  redirect(`/admin/events/${id}?status_updated=1`);
}
