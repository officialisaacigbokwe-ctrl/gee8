"use server";

import { createClient } from "@/lib/supabase/server";

export async function checkInTicket(
  eventId: string,
  ticketToken: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      status: "unauthenticated",
      message: "Please sign in before scanning tickets.",
    };
  }

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      eventId
    ) ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      ticketToken
    )
  ) {
    return {
      success: false,
      status: "invalid",
      message: "The scanned ticket code is not valid.",
    };
  }

  const { data, error } = await supabase.rpc("check_in_ticket", {
    p_event_id: eventId,
    p_ticket_token: ticketToken,
  });

  if (error) {
    return {
      success: false,
      status: "error",
      message: error.message,
    };
  }

  return data;
}