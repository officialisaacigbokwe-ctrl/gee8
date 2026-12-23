
"use server";

import { createClient } from "@/lib/supabase/server";

export async function inviteGuest(
  primaryTicketToken: string,
  formData: FormData
) {
  const tokenPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!tokenPattern.test(primaryTicketToken)) {
    return {
      success: false,
      message: "Invalid primary ticket.",
    };
  }

  const name = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();

  if (!name || !email || !email.includes("@")) {
    return {
      success: false,
      message: "Enter the guest's name and a valid email address.",
    };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("invite_event_guest", {
    p_primary_ticket_token: primaryTicketToken,
    p_guest_name: name,
    p_guest_email: email,
    p_guest_phone: phone || null,
  });

  if (error) {
    return {
      success: false,
      message: error.message,
    };
  }

  return data;
}
