
"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function verifyAccess(eventId: string) {
  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    redirect("/admin");
  }
}

export async function updateAttendee(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const attendeeId = String(formData.get("attendee_id") || "").trim();
  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();

  const path = `/admin/events/${encodeURIComponent(eventId)}/attendees`;

  if (
    !UUID_PATTERN.test(attendeeId) ||
    !fullName ||
    fullName.length > 150 ||
    !email ||
    email.length > 254
  ) {
    redirect(`${path}?error=missing_fields`);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`${path}?error=invalid_email`);
  }

  await verifyAccess(eventId);

  const admin = createAdminClient();

  const { data: attendee, error: lookupError } = await admin
    .from("approved_attendees")
    .select("id,claimed_at")
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (lookupError || !attendee) {
    redirect(`${path}?error=attendee_not_found`);
  }

  if (attendee.claimed_at) {
    redirect(`${path}?error=attendee_already_claimed`);
  }

  const { data: duplicate, error: duplicateError } = await admin
    .from("approved_attendees")
    .select("id")
    .eq("event_id", eventId)
    .ilike("email", email)
    .neq("id", attendeeId)
    .maybeSingle();

  if (duplicateError) redirect(`${path}?error=lookup_failed`);
  if (duplicate) redirect(`${path}?error=duplicate_email`);

  const { data: updated, error } = await admin
    .from("approved_attendees")
    .update({
      full_name: fullName,
      email,
      phone: phone || null,
    })
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .is("claimed_at", null)
    .select("id");

  if (error || !updated?.length) {
    console.error("Attendee update failed:", error);
    redirect(`${path}?error=update_failed`);
  }

  redirect(`${path}?updated=1`);
}

export async function deleteAttendee(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const attendeeId = String(formData.get("attendee_id") || "").trim();

  const path = `/admin/events/${encodeURIComponent(eventId)}/attendees`;

  if (!UUID_PATTERN.test(attendeeId)) {
    redirect(`${path}?error=attendee_not_found`);
  }

  await verifyAccess(eventId);

  const admin = createAdminClient();

  const { data: attendee, error: lookupError } = await admin
    .from("approved_attendees")
    .select("id,claimed_at")
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (lookupError || !attendee) {
    redirect(`${path}?error=attendee_not_found`);
  }

  if (attendee.claimed_at) {
    redirect(`${path}?error=attendee_already_claimed`);
  }

  const { data: deleted, error } = await admin
    .from("approved_attendees")
    .delete()
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .is("claimed_at", null)
    .select("id");

  if (error || !deleted?.length) {
    console.error("Attendee deletion failed:", error);
    redirect(`${path}?error=delete_failed`);
  }

  redirect(`${path}?deleted=1`);
}
