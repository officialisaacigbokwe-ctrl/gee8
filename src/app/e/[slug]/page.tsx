
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { CalendarDays, Clock, MapPin } from "lucide-react";

import { createAdminClient } from "@/lib/supabase/admin";
import RegistrationForm from "./RegistrationForm";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string }>;
};

type PublicEvent = {
  [key: string]: any;
};

function EventLoadError({
  slug,
  code,
}: {
  slug: string;
  code: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f6f4] px-5 py-12 text-[#242424]">
      <section className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold">
          Event temporarily unavailable
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          We could not load this event right now. Please refresh the page
          shortly. Your registration has not been submitted.
        </p>

        <p className="mt-5 rounded-lg bg-gray-50 p-3 font-mono text-xs text-gray-500">
          {code}
        </p>
        <a
          href={`/e/${encodeURIComponent(slug)}`}
          className="mt-6 inline-block rounded-lg bg-[#e76b24] px-6 py-3 text-sm font-bold text-white hover:bg-[#cf5b1b]"
        >
          Try again
        </a>
      </section>
    </main>
  );
}

async function PublicEventContent({
  params,
  searchParams,
}: PageProps) {
  await io();

  const [{ slug }, query] = await Promise.all([
    params,
    searchParams,
  ]);

  let event: PublicEvent | null = null;

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      console.error("Gee8 public event database error:", {
        slug,
        message: error.message,
        code: error.code,
      });

      return (
        <EventLoadError
          slug={slug}
          code="GEE8_PUBLIC_EVENT_DATABASE_ERROR"
        />
      );
    }

    event = data as PublicEvent | null;
  } catch (error) {
    console.error("Gee8 public event loading error:", error);

    return (
      <EventLoadError
        slug={slug}
        code="GEE8_PUBLIC_EVENT_SERVER_ERROR"
      />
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
            style={{
              color: event.primary_color || "#e76b24",
            }}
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

export default function PublicEventPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f6f4] p-10">
          Loading event...
        </main>
      }
    >
      <PublicEventContent {...props} />
    </Suspense>
  );
}
