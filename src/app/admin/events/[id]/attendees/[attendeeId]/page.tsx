
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateAttendee, deleteAttendee } from "../manage-actions";

async function EditAttendeeContent({
  eventId,
  attendeeId,
}: {
  eventId: string;
  attendeeId: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: allowed } = await supabase.rpc("is_event_admin", {
    target_event: eventId,
  });

  if (!allowed) redirect("/admin");

  const admin = createAdminClient();

  const { data: attendee, error } = await admin
    .from("approved_attendees")
    .select("id,event_id,full_name,email,phone,claimed_at")
    .eq("id", attendeeId)
    .eq("event_id", eventId)
    .maybeSingle();

  if (error || !attendee) notFound();

  const claimed = Boolean(attendee.claimed_at);

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-10 text-[#242424]">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/admin/events/${eventId}/attendees`}
          className="text-sm font-medium text-[#976d4b] hover:underline"
        >
          ← Back to attendees
        </Link>

        <section className="mt-7 rounded-2xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#e76b24]">
            Attendee management
          </p>

          <h1 className="mt-2 font-serif text-3xl font-bold">
            Attendee details
          </h1>

          {claimed ? (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              This attendee has already claimed a ticket. Their approved
              registration cannot be edited or removed here.
            </div>
          ) : (
            <>
              <form action={updateAttendee} className="mt-7 space-y-5">
                <input type="hidden" name="event_id" value={eventId} />
                <input type="hidden" name="attendee_id" value={attendee.id} />

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Full name
                  </label>
                  <input
                    name="full_name"
                    required
                    maxLength={150}
                    defaultValue={attendee.full_name}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Email address
                  </label>
                  <input
                    name="email"
                    type="email"
                    required
                    maxLength={254}
                    defaultValue={attendee.email}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Phone number
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    maxLength={30}
                    defaultValue={attendee.phone || ""}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#e76b24] px-5 py-3.5 font-semibold text-white hover:bg-[#cf5d1c]"
                >
                  Save changes
                </button>
              </form>

              <div className="mt-8 border-t border-gray-100 pt-6">
                <h2 className="font-semibold text-red-700">
                  Remove attendee
                </h2>
                <p className="mt-2 text-sm text-gray-600">
                  This permanently removes this person from the approved
                  attendee list. This cannot be undone.
                </p>

                <form action={deleteAttendee} className="mt-4">
                  <input type="hidden" name="event_id" value={eventId} />
                  <input type="hidden" name="attendee_id" value={attendee.id} />
                  <button
                    type="submit"
                    className="rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Remove attendee
                  </button>
                </form>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default async function EditAttendeePage({
  params,
}: {
  params: Promise<{ id: string; attendeeId: string }>;
}) {
  const { id, attendeeId } = await params;

  return (
    <Suspense fallback={<div className="p-8">Loading attendee...</div>}>
      <EditAttendeeContent eventId={id} attendeeId={attendeeId} />
    </Suspense>
  );
}
