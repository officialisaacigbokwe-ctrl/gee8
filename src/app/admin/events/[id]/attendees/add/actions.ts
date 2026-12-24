
"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";

export async function addAttendee(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();

  const basePath = `/admin/events/${encodeURIComponent(eventId)}/attendees`;

  function fail(reason: string): never {
    redirect(`${basePath}/add?error=${encodeURIComponent(reason)}`);
  }

  if (!fullName || !email) fail("missing_fields");

  if (fullName.length > 150 || email.length > 254) {
    fail("missing_fields");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("invalid_email");
  }

  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    redirect("/admin");
  }

  const admin = createAdminClient();

  const { data: existing, error: lookupError } = await admin
    .from("approved_attendees")
    .select("id")
    .eq("event_id", eventId)
    .ilike("email", email)
    .maybeSingle();

  if (lookupError) fail("lookup_failed");
  if (existing) fail("already_exists");

  const { error } = await admin.from("approved_attendees").insert({
    event_id: eventId,
    full_name: fullName,
    email,
    phone: phone || null,
    claim_code_hash: null,
    claimed_at: null,
  });

  if (error) {
    console.error("Add attendee error:", error);
    fail("save_failed");
  }

  redirect(`${basePath}?added=1`);
}
