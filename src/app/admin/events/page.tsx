
import Link from "next/link";
import { Suspense } from "react";
import { io } from "next/cache";
import {
  CalendarDays,
  Plus,
  ArrowLeft,
  Search,
  ShieldCheck,
} from "lucide-react";
import { getManageableEvents } from "@/lib/events/get-manageable-events";
import {
  canCreateEvents,
  EventCreationAccessNotice,
} from "@/lib/events/event-creation-access";

async function EventsContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  await io();

  const params = await searchParams;
  const { events, user, profile } = await getManageableEvents();
  const canCreate = canCreateEvents(profile);

  const filtered = events.filter((event) => {
    const matchesStatus =
      !params.status ||
      params.status === "all" ||
      event.status === params.status;

    const matchesSearch =
      !params.q ||
      event.name.toLowerCase().includes(params.q.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-[#f5f5f4] text-[#202020]">
      <header className="flex items-center justify-between bg-white px-6 py-5 md:px-10">
        <Link href="/admin" className="text-2xl font-bold">
          Gee8
        </Link>

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-gray-600"
        >
          <ArrowLeft size={17} />
          Dashboard
        </Link>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 md:px-10">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#d86625]">
              Workspace
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Event management
            </h1>

            <p className="mt-2 text-gray-500">
              Create, organise and manage events assigned to your workspace.
            </p>
          </div>

          {canCreate ? (
            <Link
              href="/admin/events/new"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e76b24] px-5 py-3 font-semibold text-white"
            >
              <Plus size={19} />
              Create event
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gray-300 px-5 py-3 font-semibold text-gray-600"
            >
              <Plus size={19} />
              Event creation locked
            </button>
          )}
        </div>

        {!canCreate && (
          <div className="mt-6">
            <EventCreationAccessNotice profile={profile} />
          </div>
        )}

        <form className="mt-8 grid gap-3 rounded-2xl border bg-white p-4 sm:grid-cols-[1fr_180px_auto]">
          <div className="flex items-center gap-2 rounded-lg border px-3">
            <Search size={18} className="text-gray-400" />

            <input
              name="q"
              defaultValue={params.q}
              placeholder="Search event name..."
              className="w-full py-3 text-sm outline-none"
            />
          </div>

          <select
            name="status"
            defaultValue={params.status || "all"}
            className="rounded-lg border px-3 py-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
            <option value="completed">Completed</option>
          </select>

          <button className="rounded-lg bg-[#242424] px-5 py-3 text-sm font-semibold text-white">
            Filter
          </button>
        </form>

        <section className="mt-6 overflow-hidden rounded-2xl border bg-white">
          <div className="border-b px-6 py-5">
            <h2 className="font-bold">
              Manageable events ({filtered.length})
            </h2>
          </div>

          {filtered.length ? (
            filtered.map((event) => (
              <div
                key={event.id}
                className="flex flex-col justify-between gap-4 border-b p-6 last:border-0 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-orange-50 p-3 text-[#e76b24]">
                    <CalendarDays size={22} />
                  </div>

                  <div>
                    <h3 className="font-semibold">{event.name}</h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {event.event_date || "Date not set"}
                      {event.venue ? ` · ${event.venue}` : ""}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-600">
                        {event.status}
                      </span>

                      {event.created_by !== user.id && (
  <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-xs text-[#b85b24]">
    <ShieldCheck size={13} />
    Assigned event
  </span>
)}
                    </div>
                  </div>
                </div>

                <Link
                  href={`/admin/events/${event.id}`}
                  className="font-semibold text-[#d86625]"
                >
                  Manage event →
                </Link>
              </div>
            ))
          ) : (
            <div className="px-6 py-16 text-center">
              <CalendarDays
                className="mx-auto mb-3 text-gray-400"
                size={34}
              />

              <h3 className="font-semibold">
                No matching events
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Try another search or create a new event.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function EventsPage(props: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading events...</div>}>
      <EventsContent {...props} />
    </Suspense>
  );
}
