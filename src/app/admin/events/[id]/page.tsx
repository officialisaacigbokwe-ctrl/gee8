
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Ticket,
  Users,
  Pencil,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import ShareEventLink from "./ShareEventLink";
import { updateEventStatus } from "../actions";
import {
  canCreateEvents,
  EventCreationAccessNotice,
} from "@/lib/events/event-creation-access";

async function EventContent({
  id,
  created,
}: {
  id: string;
  created?: string;
}) {
  await io();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("platform_role, account_status")
    .eq("id", user.id)
    .maybeSingle();

  const { data: event, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !event) notFound();

  const [
    { count: ticketCount },
    { count: checkinCount },
  ] = await Promise.all([
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("event_id", id),

    supabase
      .from("checkins")
      .select("id", { count: "exact", head: true })
      .eq("event_id", id),
  ]);

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-10 text-[#242424]">
      <div className="mx-auto max-w-5xl">

        {!canCreateEvents(profile) && (
          <div className="mb-6">
            <EventCreationAccessNotice profile={profile} />
          </div>
        )}

        <Link
          href="/admin/events"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#e76b24]"
        >
          <ArrowLeft size={17} />
          Back to events
        </Link>

        {created === "1" && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Your event has been created successfully.
          </div>
        )}

        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#e76b24]">
              Event workspace
            </p>

            <h1 className="text-3xl font-bold">
              {event.name}
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your event, attendees and registration link.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/admin/events/${event.id}/edit`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#242424] px-5 py-3 text-sm font-semibold text-white hover:bg-black"
            >
              <Pencil size={16} />
              Edit event
            </Link>

            <Link
              href={`/admin/events/${event.id}/attendees`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:border-[#e76b24] hover:text-[#e76b24]"
            >
              <Users size={16} />
              Manage attendees
            </Link>
          </div>
        </div>
        <Link
           href={`/admin/events/${id}/scan`}
         className="rounded-xl bg-[#242424] px-5 py-3 text-sm font-semibold text-white"
         >
          Scan tickets
         </Link>

         <Link
            href={`/admin/events/${id}/reports`}
         className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700"
        >
         View reports
        </Link>

        <Link
  href={`/admin/events/${id}/tickets`}
  className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700"
>
  Manage tickets
</Link>



        <ShareEventLink slug={event.slug} />

        {event.banner_url && (
          <div className="mt-7 overflow-hidden rounded-2xl bg-white">
            <img
              src={event.banner_url}
              alt={`${event.name} banner`}
              className="max-h-80 w-full object-cover"
            />
          </div>
        )}


        


        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <Ticket className="mb-3 text-[#e76b24]" />
            <p className="text-sm text-gray-500">Tickets issued</p>
            <p className="mt-1 text-3xl font-bold">
              {ticketCount || 0}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <Users className="mb-3 text-[#e76b24]" />
            <p className="text-sm text-gray-500">Check-ins</p>
            <p className="mt-1 text-3xl font-bold">
              {checkinCount || 0}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <CalendarDays className="mb-3 text-[#e76b24]" />
            <p className="text-sm text-gray-500">Event status</p>
            <p className="mt-1 text-xl font-bold capitalize">
              {event.status}
            </p>
          </div>
        </div>

        <div className="mt-7 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-5 text-xl font-bold">
            Event information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-gray-500">Event date</p>
              <p className="mt-1 font-semibold">
                {event.event_date || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Venue</p>
              <p className="mt-1 flex items-center gap-2 font-semibold">
                <MapPin size={16} />
                {event.venue || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Start time</p>
              <p className="mt-1 font-semibold">
                {event.start_time || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">End time</p>
              <p className="mt-1 font-semibold">
                {event.end_time || "Not specified"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Guest allowance</p>
              <p className="mt-1 font-semibold">
                {event.max_guests} additional guests
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Event link slug</p>
              <p className="mt-1 break-all font-semibold">
                {event.slug}
              </p>
            </div>
          </div>

          {event.description && (
            <div className="mt-6 border-t border-gray-100 pt-5">
              <p className="text-sm text-gray-500">Description</p>
              <p className="mt-2 whitespace-pre-wrap text-gray-700">
                {event.description}
              </p>
            </div>
          )}
        </div>

        <div className="mt-7 rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="mb-2 text-lg font-bold">
            Event visibility
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            Only published events can be opened through their public link.
          </p>

          <div className="flex flex-wrap gap-3">
            {(["draft", "published", "closed", "completed"] as const).map(
              (status) => (
                <form action={updateEventStatus} key={status}>
                  <input
  type="hidden"
  name="event_id"
  value={event.id}
/>

                  <input
                    type="hidden"
                    name="status"
                    value={status}
                  />

                  <button
                    type="submit"
                    disabled={event.status === status}
                    className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold capitalize transition hover:border-[#e76b24] hover:text-[#e76b24] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                  >
                    {status}
                  </button>
                </form>
              )
            )}
          </div>
        </div>

      </div>
    </main>
  );
}

async function EventPageContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const [{ id }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  return (
    <EventContent
      id={id}
      created={query.created}
    />
  );
}

export default function EventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f6f4] p-10">
          Loading event...
        </main>
      }
    >
      <EventPageContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
