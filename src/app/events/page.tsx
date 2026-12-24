
import Link from "next/link";
import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import { CalendarDays, MapPin, ArrowUpRight } from "lucide-react";

export const metadata = {
  title: "Discover Events | Gee8",
  description: "Explore upcoming events on Gee8.",
};

async function EventsContent() {
  const supabase = createAdminClient();

  const { data: events, error } = await supabase
    .from("events")
    .select(
      "id,name,slug,description,event_date,start_time,venue,banner_url,event_logo_url"
    )
    .eq("status", "published")
    .order("event_date", { ascending: true });

  return (
    <>
      <section className="bg-[#242424] px-6 py-20 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-400">
            Discover experiences
          </p>
          <h1 className="mt-4 font-display text-4xl sm:text-6xl">
            Find your next event.
          </h1>
          <p className="mt-5 max-w-xl leading-8 text-gray-300">
            Explore events, discover new experiences and get your tickets
            through Gee8.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-9 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold">Upcoming events</h2>
            <p className="mt-2 text-sm text-gray-500">
              Discover what's happening.
            </p>
          </div>
          <span className="text-sm text-gray-500">
            {events?.length || 0} events
          </span>
        </div>

        {error ? (
          <div className="rounded-2xl bg-white p-10 text-center text-red-600">
            Events could not be loaded. Please try again later.
          </div>
        ) : !events?.length ? (
          <div className="rounded-2xl border border-black/5 bg-white px-6 py-20 text-center">
            <CalendarDays className="mx-auto text-[#e76b24]" size={42} />
            <h3 className="mt-5 text-xl font-bold">
              No published events yet
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              There are no public events available at the moment. Please
              check back soon for new experiences.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="overflow-hidden rounded-2xl border border-black/5 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                {event.banner_url ? (
                  <img
                    src={event.banner_url}
                    alt={event.name}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-[#242424]">
                    <span className="text-5xl font-bold text-white">
                      Gee<span className="text-[#e76b24]">8</span>
                    </span>
                  </div>
                )}

                <div className="p-6">
                  <h3 className="text-xl font-bold">{event.name}</h3>

                  {event.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-500">
                      {event.description}
                    </p>
                  )}

                  <div className="mt-5 space-y-2 text-sm text-gray-500">
                    {event.event_date && (
                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {event.event_date}
                        {event.start_time
                          ? ` · ${event.start_time.slice(0, 5)}`
                          : ""}
                      </p>
                    )}

                    {event.venue && (
                      <p className="flex items-center gap-2">
                        <MapPin size={16} />
                        {event.venue}
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/e/${event.slug}`}
                    className="mt-6 inline-flex items-center gap-2 font-semibold text-[#e76b24] hover:underline"
                  >
                    View event <ArrowUpRight size={17} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function EventsPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f4] text-[#242424]">
      <header className="border-b border-black/5 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold">
            Gee<span className="text-[#e76b24]">8</span>
          </Link>

          <div className="flex gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-[#e76b24]">Home</Link>
            <Link href="/events" className="text-[#e76b24]">Events</Link>
            <Link href="/about" className="hover:text-[#e76b24]">About</Link>
          </div>
        </nav>
      </header>

      <Suspense fallback={
        <div className="mx-auto max-w-7xl px-6 py-20">
          Loading published events...
        </div>
      }>
        <EventsContent />
      </Suspense>

      <footer className="bg-[#242424] px-6 py-8 text-center text-sm text-gray-400">
        © 2026 Gee8. All rights reserved.
      </footer>
    </main>
  );
}
