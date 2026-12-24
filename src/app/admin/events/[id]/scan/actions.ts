
"use server";

import { getEventAdminContext } from "@/lib/events/get-event-admin-context";

export async function checkInTicket(
  eventId: string,
  ticketToken: string
) {
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(eventId) || !uuidPattern.test(ticketToken)) {
    return {
      success: false,
      status: "invalid",
      message: "The scanned ticket code is not valid.",
    };
  }

  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    return {
      success: false,
      status: context.status,
      message: context.message,
    };
  }

  const { data, error } = await context.supabase.rpc(
    "check_in_ticket",
    {
      p_event_id: eventId,
      p_ticket_token: ticketToken,
    }
  );

  if (error) {
    console.error("Ticket check-in failed:", error.message);

    return {
      success: false,
      status: "error",
      message: "Unable to verify this ticket. Please try again.",
    };
  }

  return data;
}
