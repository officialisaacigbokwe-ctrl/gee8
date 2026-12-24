
"use server";

import { getEventAdminContext } from "@/lib/events/get-event-admin-context";

export async function generateClaimCodes(eventId: string) {
  const context = await getEventAdminContext(eventId);

  if (!context.ok) {
    return {
      success: false,
      message: context.message,
    };
  }

  const { data, error } = await context.supabase.rpc(
    "issue_attendee_claim_codes",
    {
      p_event_id: eventId,
    }
  );

  if (error) {
    console.error("Claim-code generation failed:", error.message);

    return {
      success: false,
      message: "Unable to generate claim codes. Please try again.",
    };
  }

  return data;
}
