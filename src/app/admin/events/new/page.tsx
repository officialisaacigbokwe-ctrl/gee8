
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import { createEvent } from "../actions";
import { ArrowLeft } from "lucide-react";

async function NewEventForm({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await io();
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#f5f5f4] text-[#202020]">
      <header className="bg-white px-6 py-5 md:px-10">
        <Link href="/admin" className="text-2xl font-bold">
          Gee8
        </Link>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10">
        <Link
          href="/admin/events"
          className="inline-flex items-center gap-2 text-sm text-gray-500"
        >
          <ArrowLeft size={16} />
          Back to events
        </Link>

        <h1 className="mt-5 text-3xl font-bold">Create an event</h1>

        <p className="mt-2 text-gray-500">
          Set up your event details and appearance. Once created, your event
          will automatically become visible to visitors on the public Gee8
          Events page. You can later change its status to draft, closed or
          completed.
        </p>

        {params.error && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {params.error === "name_required"
              ? "Please enter an event name."
              : "We couldn't save your event. Please check the details and try again."}
          </div>
        )}

        <form
          action={createEvent}
          encType="multipart/form-data"
          className="mt-8 space-y-6"
        >
          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-lg font-bold">Event information</h2>

            <div className="mt-5 grid gap-5">
              <label className="text-sm font-medium">
                Event name *
                <input
                  required
                  name="name"
                  placeholder="Enter event name"
                  className="mt-2 w-full rounded-lg border px-4 py-3"
                />
              </label>

              <label className="text-sm font-medium">
                Description
                <textarea
                  name="description"
                  rows={5}
                  placeholder="Describe your event..."
                  className="mt-2 w-full rounded-lg border px-4 py-3"
                />
              </label>

              <label className="text-sm font-medium">
                Venue
                <input
                  name="venue"
                  placeholder="Event venue or online location"
                  className="mt-2 w-full rounded-lg border px-4 py-3"
                />
              </label>

              <label className="text-sm font-medium">
                Event date
                <input
                  type="date"
                  name="event_date"
                  className="mt-2 w-full rounded-lg border px-4 py-3"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Start time
                  <input
                    type="time"
                    name="start_time"
                    className="mt-2 w-full rounded-lg border px-4 py-3"
                  />
                </label>

                <label className="text-sm font-medium">
                  End time
                  <input
                    type="time"
                    name="end_time"
                    className="mt-2 w-full rounded-lg border px-4 py-3"
                  />
                </label>
              </div>

              <label className="text-sm font-medium">
                Maximum additional guests per attendee
                <input
                  type="number"
                  name="max_guests"
                  min="0"
                  max="100"
                  defaultValue="2"
                  className="mt-2 w-full rounded-lg border px-4 py-3"
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-lg font-bold">Event branding</h2>

            <p className="mt-1 text-sm text-gray-500">
              Upload your images directly. JPG, PNG, WEBP or GIF; maximum
              5 MB each.
            </p>

            <div className="mt-5 grid gap-5">
              <label className="text-sm font-medium">
                Event banner
                <input
                  type="file"
                  name="banner_file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full rounded-lg border p-3 text-sm"
                />
              </label>

              <label className="text-sm font-medium">
                Event logo
                <input
                  type="file"
                  name="event_logo_file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full rounded-lg border p-3 text-sm"
                />
              </label>

              <label className="text-sm font-medium">
                Organisation logo
                <input
                  type="file"
                  name="organisation_logo_file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full rounded-lg border p-3 text-sm"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm font-medium">
                  Primary colour
                  <input
                    type="color"
                    name="primary_color"
                    defaultValue="#C85A24"
                    className="mt-2 h-12 w-full rounded-lg border p-1"
                  />
                </label>

                <label className="text-sm font-medium">
                  Secondary colour
                  <input
                    type="color"
                    name="secondary_color"
                    defaultValue="#202020"
                    className="mt-2 h-12 w-full rounded-lg border p-1"
                  />
                </label>

                <label className="text-sm font-medium">
                  Ticket colour
                  <input
                    type="color"
                    name="ticket_color"
                    defaultValue="#FFFFFF"
                    className="mt-2 h-12 w-full rounded-lg border p-1"
                  />
                </label>
              </div>
            </div>
          </section>

          <div className="flex flex-wrap justify-end gap-3">
            <Link
              href="/admin/events"
              className="rounded-xl border bg-white px-5 py-3 font-semibold"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="rounded-xl bg-[#e76b24] px-6 py-3 font-semibold text-white transition hover:bg-[#cf5b1d]"
            >
              Create and publish event
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function NewEventPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading event form...</div>}>
      <NewEventForm {...props} />
    </Suspense>
  );
}
