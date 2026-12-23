
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function manageAttendees(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const eventId = String(formData.get("event_id") || "");
  const name = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const phone = String(formData.get("phone") || "").trim();

  if (!eventId || !name || !email) {
    redirect(`/admin/events/${eventId}/attendees?error=missing`);
  }

  const { data, error } = await supabase.rpc(
    "manage_event_attendees",
    {
      p_event_id: eventId,
      p_action: "add",
      p_attendees: [
        {
          full_name: name,
          email,
          phone,
        },
      ],
    }
  );

  if (error) {
    console.error("Attendee creation error:", error.message);
    redirect(`/admin/events/${eventId}/attendees?error=failed`);
  }

  if (data?.skipped > 0) {
    redirect(`/admin/events/${eventId}/attendees?error=duplicate`);
  }

  revalidatePath(`/admin/events/${eventId}/attendees`);
  redirect(`/admin/events/${eventId}/attendees?success=added`);
}

export async function importAttendees(
  eventId: string,
  attendees: { full_name: string; email: string; phone?: string }[]
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Please sign in again.");

  if (!eventId || !Array.isArray(attendees) || attendees.length === 0) {
    throw new Error("No valid attendee records were supplied.");
  }

  if (attendees.length > 2000) {
    throw new Error("Import is limited to 2,000 attendees at a time.");
  }

  const { data, error } = await supabase.rpc(
    "manage_event_attendees",
    {
      p_event_id: eventId,
      p_action: "import",
      p_attendees: attendees,
    }
  );

  if (error) throw new Error(error.message);

  revalidatePath(`/admin/events/${eventId}/attendees`);

  return {
    added: Number(data?.added || 0),
    skipped: Number(data?.skipped || 0),
  };
}
