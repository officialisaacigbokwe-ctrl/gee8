
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function verifyAccess(eventId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data, error } = await supabase.rpc("is_event_admin", {
    target_event: eventId,
  });

  if (error || !data) redirect("/admin");
}

export async function updateAttendee(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const attendeeId = String(formData.get("attendee_id") || "").trim();
  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();

  const path = `/admin/events/${eventId}/attendees`;

  if (!eventId || !attendeeId || !fullName || !email) {
    redirect(`${path}?error=missing_fields`);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`${path}?error=invalid_email`);
  }

  await verifyAccess(eventId);

  const admin = createAdminClient();

  const { data: attendee, error: lookupError } = await admin
    .from("approved_attendees")
    .select("id, claimed_at")
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (lookupError || !attendee) {
    redirect(`${path}?error=attendee_not_found`);
  }

  if (attendee.claimed_at) {
    redirect(`${path}?error=attendee_already_claimed`);
  }

  const { data: duplicate } = await admin
    .from("approved_attendees")
    .select("id")
    .eq("event_id", eventId)
    .ilike("email", email)
    .neq("id", attendeeId)
    .maybeSingle();

  if (duplicate) {
    redirect(`${path}?error=duplicate_email`);
  }

  const { error } = await admin
    .from("approved_attendees")
    .update({
      full_name: fullName,
      email,
      phone: phone || null,
    })
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .is("claimed_at", null);

  if (error) {
    console.error("Attendee update failed:", error);
    redirect(`${path}?error=update_failed`);
  }

  redirect(`${path}?updated=1`);
}

export async function deleteAttendee(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const attendeeId = String(formData.get("attendee_id") || "").trim();

  const path = `/admin/events/${eventId}/attendees`;

  if (!eventId || !attendeeId) {
    redirect(`${path}?error=missing_fields`);
  }

  await verifyAccess(eventId);

  const admin = createAdminClient();

  const { data: attendee, error: lookupError } = await admin
    .from("approved_attendees")
    .select("id, claimed_at")
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (lookupError || !attendee) {
    redirect(`${path}?error=attendee_not_found`);
  }

  if (attendee.claimed_at) {
    redirect(`${path}?error=attendee_already_claimed`);
  }

  const { error } = await admin
    .from("approved_attendees")
    .delete()
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .is("claimed_at", null);

  if (error) {
    console.error("Attendee deletion failed:", error);
    redirect(`${path}?error=delete_failed`);
  }

  redirect(`${path}?deleted=1`);
}
