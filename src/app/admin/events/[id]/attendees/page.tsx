
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

import AttendeeImport from "./AttendeeImport";
import ClaimCodeExport from "./ClaimCodeExport";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function AttendeesPageContent({ params }: PageProps) {
  const { id } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Confirm that the signed-in user manages this event.
  const { data: isEventAdmin, error: permissionError } =
    await supabase.rpc("is_event_admin", {
      target_event: id,
    });

  if (permissionError || !isEventAdmin) {
    redirect("/admin");
  }

  // Use the server-only admin client after checking access.
  const admin = createAdminClient();

  const { data: event, error: eventError } = await admin
    .from("events")
    .select("id, name, slug")
    .eq("id", id)
    .single();

  if (eventError || !event) {
    notFound();
  }

  const { data: attendees, error: attendeesError } = await admin
    .from("approved_attendees")
    .select("id, full_name, email, phone, claimed_at")
    .eq("event_id", id)
    .order("full_name", { ascending: true });

  if (attendeesError) {
    throw new Error("Unable to load the event attendees.");
  }

  const attendeeList = attendees ?? [];
  const totalAttendees = attendeeList.length;
  const claimedAttendees = attendeeList.filter(
    (attendee) => attendee.claimed_at
  ).length;
  const pendingAttendees = totalAttendees - claimedAttendees;

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-4 py-8 text-[#242424] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={`/admin/events/${id}`}
              className="text-sm font-medium text-[#e76b24] hover:underline"
            >
              ← Back to event
            </Link>

            <h1 className="mt-3 text-3xl font-bold">
              Manage attendees
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Manage the approved attendee list for {event.name}.
            </p>
          </div>

          <Link
            href={`/admin/events/${id}/reports`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-gray-50"
          >
            View reports
          </Link>
        </div>

        {/* Attendee statistics */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Total approved</p>
            <p className="mt-2 text-3xl font-bold">{totalAttendees}</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Tickets claimed</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {claimedAttendees}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Awaiting registration</p>
            <p className="mt-2 text-3xl font-bold text-[#e76b24]">
              {pendingAttendees}
            </p>
          </div>
        </section>

        {/* Import attendees */}
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold">Import attendees</h2>
          <p className="mt-1 text-sm text-gray-500">
            Upload your approved attendee list using the CSV import tool.
          </p>

          <div className="mt-5">
            <AttendeeImport eventId={id} />
          </div>
        </section>

        {/* Generate claim codes */}
        <section className="rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-bold">
            Attendee claim codes
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Generate unique one-time codes for approved attendees.
            Share each code privately with its intended attendee.
          </p>

          <div className="mt-5">
            <ClaimCodeExport eventId={id} />
          </div>
        </section>

        {/* Attendee list */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 p-6">
            <div>
              <h2 className="text-lg font-bold">Approved attendees</h2>
              <p className="mt-1 text-sm text-gray-500">
                People authorised to register for this event.
              </p>
            </div>

            <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-[#e76b24]">
              {totalAttendees} attendees
            </span>
          </div>

          {totalAttendees === 0 ? (
            <div className="px-6 py-12 text-center">
              <h3 className="font-semibold">No attendees yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Import an approved attendee list to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-6 py-4">Attendee</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Registration</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {attendeeList.map((attendee) => (
                    <tr key={attendee.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium">
                        {attendee.full_name}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {attendee.email || "—"}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {attendee.phone || "—"}
                      </td>

                      <td className="px-6 py-4">
                        {attendee.claimed_at ? (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                            Claimed
                          </span>
                        ) : (
                          <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                            Not claimed
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AttendeesPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f6f4] p-8">
          <p className="text-sm text-gray-500">
            Loading attendees...
          </p>
        </main>
      }
    >
      <AttendeesPageContent {...props} />
    </Suspense>
  );
}
