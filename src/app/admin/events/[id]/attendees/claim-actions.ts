
"use server";

import { createClient } from "@/lib/supabase/server";

export async function generateClaimCodes(eventId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      message: "Please sign in again.",
    };
  }

  const { data, error } = await supabase.rpc(
    "issue_attendee_claim_codes",
    {
      p_event_id: eventId,
    }
  );

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return data;
}
