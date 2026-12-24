
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sendTicketConfirmationEmail } from "@/lib/email/send-ticket-confirmation";

export async function registerAttendee(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const eventSlug = String(formData.get("event_slug") || "").trim();
  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();
  const claimCode = String(formData.get("claim_code") || "")
    .trim()
    .toUpperCase();

  const eventPath = `/e/${encodeURIComponent(eventSlug)}`;

  function fail(reason: string): never {
    redirect(`${eventPath}?error=${encodeURIComponent(reason)}`);
  }

  if (!eventId || !eventSlug || !fullName || !email || !claimCode) {
    fail("missing_fields");
  }

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      eventId
    )
  ) {
    fail("invalid_event");
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    fail("invalid_email");
  }

  if (!/^[A-F0-9]{16}$/.test(claimCode)) {
    fail("invalid_claim_code");
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc(
    "register_approved_attendee",
    {
      p_event_id: eventId,
      p_full_name: fullName,
      p_email: email,
      p_phone: phone || null,
      p_claim_code: claimCode,
    }
  );

  if (error || !data) {
    const message = (error?.message || "").toLowerCase();

    if (
      message.includes("already claimed") ||
      message.includes("already registered")
    ) {
      fail("already_claimed");
    }

    if (
      message.includes("claim code") ||
      message.includes("invalid code")
    ) {
      fail("invalid_claim_code");
    }

    if (
      message.includes("approved attendee") ||
      message.includes("not found")
    ) {
      fail("not_approved");
    }

    if (
      message.includes("event") &&
      (message.includes("published") || message.includes("available"))
    ) {
      fail("event_unavailable");
    }

    if (message.includes("name")) {
      fail("name_mismatch");
    }

    console.error("Attendee registration failed:", error);
    fail("registration_failed");
  }

  const result = Array.isArray(data) ? data[0] : data;

  if (!result?.ticket_token) {
    console.error("Registration returned no ticket token:", data);
    fail("registration_failed");
  }

  // The ticket is already issued. Email failure must not invalidate it.
  try {
    const { data: event } = await supabase
      .from("events")
      .select("name, event_date, start_time, venue")
      .eq("id", eventId)
      .maybeSingle();

    await sendTicketConfirmationEmail({
      email,
      fullName,
      ticketToken: result.ticket_token,
      eventName: event?.name || "your event",
      eventDate: event?.event_date || null,
      eventTime: event?.start_time || null,
      venue: event?.venue || null,
    });
  } catch (emailError) {
    console.error(
      "Ticket issued, but confirmation email could not be sent:",
      emailError
    );
  }

  redirect(`/ticket/${result.ticket_token}`);
}
