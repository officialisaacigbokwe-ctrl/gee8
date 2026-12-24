
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { CalendarDays, Clock, MapPin } from "lucide-react";

import { createAdminClient } from "@/lib/supabase/admin";
import RegistrationForm from "./RegistrationForm";

async function PublicEventContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await io();

  const [{ slug }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  const supabase = createAdminClient();

  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (eventError) {
    console.error("Gee8 public event lookup failed:", {
      slug,
      message: eventError.message,
      code: eventError.code,
      details: eventError.details,
    });

    throw new Error(
      `Unable to load this event. Database error: ${eventError.message}`
    );
  }

  if (!event) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f6f4] text-[#242424]">
      <header className="border-b border-gray-200 bg-white px-5 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <a href="/" className="text-xl font-bold">
            Gee<span className="text-[#e76b24]">8</span>
          </a>

          <span className="text-xs text-gray-500">
            Event registration
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10">
        {event.banner_url && (
          <div className="mb-7 overflow-hidden rounded-3xl bg-white">
            <img
              src={event.banner_url}
              alt={`${event.name} banner`}
              className="max-h-[440px] w-full object-cover"
            />
          </div>
        )}

        <section className="rounded-3xl border border-gray-200 bg-white p-6 sm:p-10">
          {event.event_logo_url && (
            <img
              src={event.event_logo_url}
              alt={`${event.name} logo`}
              className="mb-6 max-h-24 max-w-48 object-contain"
            />
          )}

          <p
            className="mb-3 text-sm font-bold uppercase tracking-widest"
            style={{ color: event.primary_color || "#e76b24" }}
          >
            You're invited
          </p>

          <h1 className="text-3xl font-bold sm:text-5xl">
            {event.name}
          </h1>

          {event.description && (
            <p className="mt-5 max-w-3xl whitespace-pre-wrap leading-7 text-gray-600">
              {event.description}
            </p>
          )}

          <div className="mt-8 grid gap-5 border-t border-gray-100 pt-7 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-1 shrink-0 text-[#e76b24]" />
              <div>
                <p className="text-xs text-gray-500">Date</p>
                <p className="mt-1 font-semibold">
                  {event.event_date || "To be announced"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-1 shrink-0 text-[#e76b24]" />
              <div>
                <p className="text-xs text-gray-500">Time</p>
                <p className="mt-1 font-semibold">
                  {event.start_time || "To be announced"}
                  {event.end_time ? ` – ${event.end_time}` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-1 shrink-0 text-[#e76b24]" />
              <div>
                <p className="text-xs text-gray-500">Venue</p>
                <p className="mt-1 font-semibold">
                  {event.venue || "To be announced"}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-8">
          <RegistrationForm
            eventId={event.id}
            eventSlug={event.slug}
            error={query.error}
          />
        </div>

        <footer className="py-8 text-center text-xs text-gray-500">
          Event registration powered by Gee8.
        </footer>
      </div>
    </main>
  );
}

export default function PublicEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f6f4] p-10">
          Loading event...
        </main>
      }
    >
      <PublicEventContent
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}
