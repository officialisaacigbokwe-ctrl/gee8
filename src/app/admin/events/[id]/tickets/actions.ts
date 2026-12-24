
"use server";

import { getEventAdminContext } from "@/lib/events/get-event-admin-context";
import { createAdminClient } from "@/lib/supabase/admin";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function cancelTicket(formData: FormData) {
  const eventId = String(formData.get("event_id") || "").trim();
  const ticketId = String(formData.get("ticket_id") || "").trim();

  if (!UUID_PATTERN.test(eventId) || !UUID_PATTERN.test(ticketId)) {
    redirect("/admin/events");
  }

  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    redirect("/admin");
  }

  const admin = createAdminClient();

  const { data: ticket, error: lookupError } = await admin
    .from("tickets")
    .select("id,status")
    .eq("id", ticketId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (lookupError || !ticket) {
    redirect(`/admin/events/${eventId}/tickets?error=ticket_not_found`);
  }

  if (ticket.status === "checked_in") {
    redirect(`/admin/events/${eventId}/tickets?error=already_checked_in`);
  }

  if (ticket.status === "cancelled") {
    redirect(`/admin/events/${eventId}/tickets?error=already_cancelled`);
  }

  const { error } = await admin
    .from("tickets")
    .update({ status: "cancelled" })
    .eq("id", ticketId)
    .eq("event_id", eventId)
    .eq("status", "issued");

  if (error) {
    console.error("Gee8 ticket cancellation error:", error);
    redirect(`/admin/events/${eventId}/tickets?error=cancel_failed`);
  }

  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath(`/admin/events/${eventId}/tickets`);

  redirect(`/admin/events/${eventId}/tickets?cancelled=1`);
}
