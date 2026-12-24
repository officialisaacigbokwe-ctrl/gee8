
import { Suspense } from "react";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import AttendeeImport from "./AttendeeImport";
import ClaimCodeExport from "./ClaimCodeExport";

const errorMessages: Record<string, string> = {
  missing_fields: "Please complete all required fields.",
  invalid_email: "Please enter a valid email address.",
  already_exists: "An attendee with this email already exists.",
  attendee_not_found: "The attendee could not be found.",
  attendee_already_claimed:
    "This attendee has already claimed a ticket and cannot be edited or removed here.",
  duplicate_email: "Another attendee already uses this email address.",
  update_failed: "Unable to update attendee details.",
  delete_failed: "Unable to remove attendee.",
  lookup_failed: "Unable to verify attendee details.",
  save_failed: "Unable to save the attendee.",
};

async function AttendeesPageContent({
  id,
  error,
  added,
  updated,
  deleted,
}: {
  id: string;
  error?: string;
  added?: string;
  updated?: string;
  deleted?: string;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: isAdmin, error: permissionError } = await supabase.rpc(
    "is_event_admin",
    { target_event: id }
  );

  if (permissionError || !isAdmin) redirect("/admin");

  const admin = createAdminClient();

  const { data: event, error: eventError } = await admin
    .from("events")
    .select("id,name,event_date,status")
    .eq("id", id)
    .maybeSingle();

  if (eventError || !event) notFound();

  const { data: attendees, error: attendeesError } = await admin
    .from("approved_attendees")
    .select("id,full_name,email,phone,claimed_at,created_at")
    .eq("event_id", id)
    .order("created_at", { ascending: false });

  if (attendeesError) {
    console.error("Attendee loading error:", attendeesError);
  }

  const attendeeList = attendees || [];
  const total = attendeeList.length;
  const claimed = attendeeList.filter((a) => Boolean(a.claimed_at)).length;
  const awaiting = total - claimed;

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-4 py-8 text-[#242424] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Navigation */}
        <Link
          href={`/admin/events/${id}`}
          className="text-sm font-medium text-[#976d4b] hover:underline"
        >
          ← Back to event
        </Link>

        {/* Header */}
        <div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#e76b24]">
              Event management
            </p>

            <h1 className="mt-2 font-serif text-3xl font-bold sm:text-4xl">
              Attendees
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Manage approved registrations for {event.name}.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/admin/events/${id}/reports`}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold hover:bg-gray-50"
            >
              View reports
            </Link>

            <Link
              href={`/admin/events/${id}/attendees/add`}
              className="rounded-xl bg-[#e76b24] px-5 py-3 text-sm font-semibold text-white hover:bg-[#cf5d1c]"
            >
              + Add attendee
            </Link>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {errorMessages[error] || "Something went wrong. Please try again."}
          </div>
        )}

        {added && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Attendee successfully added to the approved list.
          </div>
        )}

        {updated && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Attendee details successfully updated.
          </div>
        )}

        {deleted && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Attendee successfully removed.
          </div>
        )}

        {/* Statistics */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-black/5 bg-white p-5">
            <p className="text-sm text-gray-500">Total approved</p>
            <p className="mt-2 text-3xl font-bold">{total}</p>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white p-5">
            <p className="text-sm text-gray-500">Tickets claimed</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {claimed}
            </p>
          </div>

          <div className="rounded-2xl border border-black/5 bg-white p-5">
            <p className="text-sm text-gray-500">Awaiting registration</p>
            <p className="mt-2 text-3xl font-bold text-[#e76b24]">
              {awaiting}
            </p>
          </div>
        </div>

        {/* Import */}
        <section className="mt-8 rounded-2xl border border-black/5 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold">Import attendees</h2>
          <p className="mt-2 text-sm text-gray-600">
            Upload your approved attendee list to add multiple people at once.
          </p>

          <div className="mt-5">
            <AttendeeImport eventId={id} />
          </div>
        </section>

        {/* Claim codes */}
        <section className="mt-6 rounded-2xl border border-black/5 bg-white p-5 sm:p-7">
          <h2 className="text-xl font-bold">Registration claim codes</h2>
          <p className="mt-2 text-sm text-gray-600">
            Generate claim codes for approved attendees who have not yet
            registered. Share each code with its intended attendee.
          </p>

          <div className="mt-5">
            <ClaimCodeExport eventId={id} />
          </div>
        </section>

        {/* Attendee directory */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-black/5 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-xl font-bold">Approved attendee list</h2>
              <p className="mt-1 text-sm text-gray-500">
                {total} approved attendee{total === 1 ? "" : "s"}
              </p>
            </div>

            <Link
              href={`/admin/events/${id}/attendees/add`}
              className="text-sm font-semibold text-[#e76b24] hover:underline"
            >
              + Add manually
            </Link>
          </div>

          {attendeesError ? (
            <div className="p-8 text-center text-sm text-red-600">
              Unable to load attendees. Please refresh the page.
            </div>
          ) : total === 0 ? (
            <div className="p-10 text-center">
              <h3 className="text-lg font-semibold">
                No approved attendees yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Import a list or add your first attendee manually.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-500">
                    <tr>
                      <th className="px-6 py-4 font-medium">Attendee</th>
                      <th className="px-6 py-4 font-medium">Phone</th>
                      <th className="px-6 py-4 font-medium">Registration</th>
                      <th className="px-6 py-4 text-right font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {attendeeList.map((attendee) => {
                      const isClaimed = Boolean(attendee.claimed_at);

                      return (
                        <tr key={attendee.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4">
                            <p className="font-semibold">
                              {attendee.full_name}
                            </p>
                            <p className="mt-1 text-gray-500">
                              {attendee.email}
                            </p>
                          </td>

                          <td className="px-6 py-4 text-gray-600">
                            {attendee.phone || "—"}
                          </td>

                          <td className="px-6 py-4">
                            {isClaimed ? (
                              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                Ticket claimed
                              </span>
                            ) : (
                              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#c45a1d]">
                                Awaiting registration
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-4 text-right">
                            <Link
                              href={`/admin/events/${id}/attendees/${attendee.id}`}
                              className="font-semibold text-[#976d4b] hover:underline"
                            >
                              View / Edit
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile attendee cards */}
              <div className="divide-y divide-gray-100 md:hidden">
                {attendeeList.map((attendee) => {
                  const isClaimed = Boolean(attendee.claimed_at);

                  return (
                    <div key={attendee.id} className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold">
                            {attendee.full_name}
                          </p>
                          <p className="mt-1 break-all text-sm text-gray-500">
                            {attendee.email}
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            {attendee.phone || "No phone number"}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isClaimed
                              ? "bg-green-50 text-green-700"
                              : "bg-orange-50 text-[#c45a1d]"
                          }`}
                        >
                          {isClaimed ? "Claimed" : "Pending"}
                        </span>
                      </div>

                      <Link
                        href={`/admin/events/${id}/attendees/${attendee.id}`}
                        className="mt-4 inline-block text-sm font-semibold text-[#976d4b] hover:underline"
                      >
                        View / Edit attendee →
                      </Link>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <div className="mt-6">
          <Link
            href={`/admin/events/${id}`}
            className="text-sm font-medium text-[#976d4b] hover:underline"
          >
            ← Return to event dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

export default async function AttendeesPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    error?: string;
    added?: string;
    updated?: string;
    deleted?: string;
  }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return (
    <Suspense fallback={<div className="p-8">Loading attendee management...</div>}>
      <AttendeesPageContent
        id={id}
        error={query.error}
        added={query.added}
        updated={query.updated}
        deleted={query.deleted}
      />
    </Suspense>
  );
}
