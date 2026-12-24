
"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type ImportRow = {
  full_name: string;
  email: string;
  phone?: string;
};

export async function importAttendees(eventId: string, rows: ImportRow[]) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(eventId)
  ) {
    return { success: false, message: "Invalid event." };
  }

  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 2000) {
    return {
      success: false,
      message: "Upload between 1 and 2,000 attendee records.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: "Please sign in again." };
  }

  const { data: allowed, error: permissionError } = await supabase.rpc(
    "is_event_admin",
    { target_event: eventId }
  );

  if (permissionError || !allowed) {
    return { success: false, message: "You cannot manage this event." };
  }

  const validRows: ImportRow[] = [];
  const seen = new Set<string>();
  let invalid = 0;
  let duplicates = 0;

  for (const row of rows) {
    const full_name = String(row.full_name || "").trim();
    const email = String(row.email || "").trim().toLowerCase();
    const phone = String(row.phone || "").trim();

    if (
      !full_name ||
      full_name.length > 150 ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      invalid++;
      continue;
    }

    if (seen.has(email)) {
      duplicates++;
      continue;
    }

    seen.add(email);
    validRows.push({ full_name, email, phone: phone.slice(0, 30) });
  }

  if (!validRows.length) {
    return {
      success: true,
      imported: 0,
      invalid,
      duplicates,
      message: "No valid new attendees were found.",
    };
  }

  const admin = createAdminClient();
  const emails = validRows.map((row) => row.email);

  const { data: existing, error: lookupError } = await admin
    .from("approved_attendees")
    .select("email")
    .eq("event_id", eventId)
    .in("email", emails);

  if (lookupError) {
    console.error("Attendee duplicate lookup:", lookupError);
    return {
      success: false,
      message: "Unable to check existing attendees.",
    };
  }

  const existingEmails = new Set(
    (existing || []).map((row) => String(row.email).toLowerCase())
  );

  const newRows = validRows
    .filter((row) => !existingEmails.has(row.email))
    .map((row) => ({
      event_id: eventId,
      full_name: row.full_name,
      email: row.email,
      phone: row.phone || null,
      claim_code_hash: null,
      claimed_at: null,
    }));

  duplicates += validRows.length - newRows.length;

  if (!newRows.length) {
    return {
      success: true,
      imported: 0,
      invalid,
      duplicates,
      message: "All valid attendees already exist.",
    };
  }

  const { error: insertError } = await admin
    .from("approved_attendees")
    .insert(newRows);

  if (insertError) {
    console.error("Attendee import failed:", insertError);
    return {
      success: false,
      message: "The import could not be saved. Please try again.",
    };
  }

  return {
    success: true,
    imported: newRows.length,
    invalid,
    duplicates,
    message: "Attendee import completed.",
  };
}
