
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { updateEvent } from "../../actions";
import { ArrowLeft } from "lucide-react";

async function EditEventForm({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await io();

  const { id } = await params;
  const query = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: event, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !event) notFound();

  return (
    <main className="min-h-screen bg-[#f5f5f4] text-[#202020]">
      <header className="bg-white px-6 py-5 md:px-10">
        <Link href="/admin" className="text-2xl font-bold">Gee8</Link>
      </header>

      <div className="mx-auto max-w-4xl px-5 py-10">
        <Link href={`/admin/events/${id}`}
          className="inline-flex items-center gap-2 text-sm text-gray-500">
          <ArrowLeft size={16} /> Back to event
        </Link>

        <h1 className="mt-5 text-3xl font-bold">Edit event</h1>
        <p className="mt-2 text-gray-500">
          Update your event information and branding.
        </p>

        {query.error && (
          <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {query.error}
          </div>
        )}

        <form action={updateEvent} encType="multipart/form-data"
          className="mt-8 space-y-6">
          <input type="hidden" name="event_id" value={id} />

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-lg font-bold">Event information</h2>

            <div className="mt-5 grid gap-5">
              <label className="text-sm font-medium">
                Event name *
                <input required name="name" defaultValue={event.name}
                  className="mt-2 w-full rounded-lg border px-4 py-3" />
              </label>

              <label className="text-sm font-medium">
                Description
                <textarea name="description" rows={5}
                  defaultValue={event.description || ""}
                  className="mt-2 w-full rounded-lg border px-4 py-3" />
              </label>

              <label className="text-sm font-medium">
                Venue
                <input name="venue" defaultValue={event.venue || ""}
                  className="mt-2 w-full rounded-lg border px-4 py-3" />
              </label>

              <label className="text-sm font-medium">
                Event date
                <input type="date" name="event_date"
                  defaultValue={event.event_date || ""}
                  className="mt-2 w-full rounded-lg border px-4 py-3" />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Start time
                  <input type="time" name="start_time"
                    defaultValue={event.start_time?.slice(0, 5) || ""}
                    className="mt-2 w-full rounded-lg border px-4 py-3" />
                </label>

                <label className="text-sm font-medium">
                  End time
                  <input type="time" name="end_time"
                    defaultValue={event.end_time?.slice(0, 5) || ""}
                    className="mt-2 w-full rounded-lg border px-4 py-3" />
                </label>
              </div>

              <label className="text-sm font-medium">
                Maximum additional guests per attendee
                <input type="number" min="0" max="100" name="max_guests"
                  defaultValue={event.max_guests}
                  className="mt-2 w-full rounded-lg border px-4 py-3" />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border bg-white p-6">
            <h2 className="text-lg font-bold">Event branding</h2>
            <p className="mt-1 text-sm text-gray-500">
              Upload a new image to replace the current one. JPG, PNG, WEBP or GIF; maximum 5 MB each.
            </p>

            <div className="mt-5 grid gap-5">
              {event.banner_url && (
                <p className="text-sm text-gray-500">
                  Current banner: <a href={event.banner_url} target="_blank"
                    rel="noreferrer" className="text-[#d86625] underline">View image</a>
                </p>
              )}
              <label className="text-sm font-medium">
                Replace event banner
                <input type="file" name="banner_file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full rounded-lg border p-3 text-sm" />
              </label>

              {event.event_logo_url && (
                <p className="text-sm text-gray-500">
                  Current event logo: <a href={event.event_logo_url} target="_blank"
                    rel="noreferrer" className="text-[#d86625] underline">View image</a>
                </p>
              )}
              <label className="text-sm font-medium">
                Replace event logo
                <input type="file" name="event_logo_file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full rounded-lg border p-3 text-sm" />
              </label>

              {event.organisation_logo_url && (
                <p className="text-sm text-gray-500">
                  Current organisation logo: <a href={event.organisation_logo_url}
                    target="_blank" rel="noreferrer"
                    className="text-[#d86625] underline">View image</a>
                </p>
              )}
              <label className="text-sm font-medium">
                Replace organisation logo
                <input type="file" name="organisation_logo_file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="mt-2 block w-full rounded-lg border p-3 text-sm" />
              </label>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-sm font-medium">
                  Primary colour
                  <input type="color" name="primary_color"
                    defaultValue={event.primary_color}
                    className="mt-2 h-12 w-full rounded-lg border p-1" />
                </label>

                <label className="text-sm font-medium">
                  Secondary colour
                  <input type="color" name="secondary_color"
                    defaultValue={event.secondary_color}
                    className="mt-2 h-12 w-full rounded-lg border p-1" />
                </label>

                <label className="text-sm font-medium">
                  Ticket colour
                  <input type="color" name="ticket_color"
                    defaultValue={event.ticket_color}
                    className="mt-2 h-12 w-full rounded-lg border p-1" />
                </label>
              </div>
            </div>
          </section>

          <div className="flex justify-end gap-3">
            <Link href={`/admin/events/${id}`}
              className="rounded-xl border bg-white px-5 py-3 font-semibold">
              Cancel
            </Link>
            <button className="rounded-xl bg-[#e76b24] px-6 py-3 font-semibold text-white">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function EditEventPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading editor...</div>}>
      <EditEventForm {...props} />
    </Suspense>
  );
}
