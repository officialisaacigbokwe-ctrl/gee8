
"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";

export async function manageAttendees(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const name = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim();

  if (!eventId || !name || !email) {
    redirect(`/admin/events/${encodeURIComponent(eventId)}/attendees?error=missing_fields`);
  }

  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    redirect("/admin");
  }

  const { data, error } = await context.supabase.rpc(
    "manage_event_attendees",
    {
      p_event_id: eventId,
      p_action: "add",
      p_attendees: [{ full_name: name, email, phone }],
    }
  );

  if (error) {
    console.error("Attendee creation error:", error);
    redirect(`/admin/events/${eventId}/attendees?error=save_failed`);
  }

  if (Number(data?.skipped || 0) > 0) {
    redirect(`/admin/events/${eventId}/attendees?error=already_exists`);
  }

  revalidatePath(`/admin/events/${eventId}/attendees`);
  redirect(`/admin/events/${eventId}/attendees?added=1`);
}

export async function importAttendees(
  eventId: string,
  attendees: { full_name: string; email: string; phone?: string }[]
) {
  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    throw new Error(
      context.status === "unauthenticated"
        ? "Please sign in again."
        : "You are not authorised to import attendees for this event."
    );
  }

  if (!Array.isArray(attendees) || attendees.length === 0) {
    throw new Error("No valid attendee records were supplied.");
  }

  if (attendees.length > 2000) {
    throw new Error("Import is limited to 2,000 attendees at a time.");
  }

  const validAttendees = attendees.map((attendee) => ({
    full_name: String(attendee.full_name || "").trim(),
    email: String(attendee.email || "").trim().toLowerCase(),
    phone: String(attendee.phone || "").trim(),
  }));

  if (
    validAttendees.some(
      (attendee) =>
        !attendee.full_name ||
        attendee.full_name.length > 150 ||
        attendee.email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(attendee.email)
    )
  ) {
    throw new Error("Some attendee records contain invalid information.");
  }

  const { data, error } = await context.supabase.rpc(
    "manage_event_attendees",
    {
      p_event_id: eventId,
      p_action: "import",
      p_attendees: validAttendees,
    }
  );

  if (error) {
    console.error("Attendee import error:", error);
    throw new Error("Unable to import attendees.");
  }

  revalidatePath(`/admin/events/${eventId}/attendees`);

  return {
    added: Number(data?.added || 0),
    skipped: Number(data?.skipped || 0),
  };
}
