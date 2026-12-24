
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";
import { addAttendee } from "./actions";

const messages: Record<string, string> = {
  missing_fields: "Please enter the attendee's name and email.",
  invalid_email: "Please enter a valid email address.",
  already_exists: "This email is already on the approved attendee list.",
  lookup_failed: "We could not verify whether this attendee already exists.",
  save_failed: "The attendee could not be saved. Please try again.",
};

async function AddAttendeeContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ id }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/login");
    if (context.status === "invalid") notFound();
    redirect("/admin");
  }

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-10 text-[#242424]">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/admin/events/${id}/attendees`}
          className="text-sm font-medium text-[#976d4b] hover:underline"
        >
          ← Back to attendees
        </Link>

        <div className="mt-7 rounded-2xl border border-black/5 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#e76b24]">
            Attendee management
          </p>

          <h1 className="mt-2 font-serif text-3xl font-bold">
            Add an attendee
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-600">
            Add someone to the approved attendee list. They will still need
            their claim code to register and receive their ticket.
          </p>

          {query.error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {messages[query.error] || "Something went wrong. Please try again."}
            </div>
          )}

          <form action={addAttendee} className="mt-7 space-y-5">
            <input type="hidden" name="event_id" value={id} />

            <div>
              <label className="mb-2 block text-sm font-medium">
                Full name *
              </label>
              <input
                name="full_name"
                required
                maxLength={150}
                placeholder="Enter attendee's full name"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Email address *
              </label>
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                placeholder="attendee@example.com"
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
                placeholder="Optional"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#e76b24] px-5 py-3.5 font-semibold text-white transition hover:bg-[#cf5d1c]"
            >
              Add to approved list
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function AddAttendeePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading attendee form...</div>}>
      <AddAttendeeContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
