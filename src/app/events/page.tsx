
import Link from "next/link";
import { Suspense } from "react";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CalendarDays,
  MapPin,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

export const metadata = {
  title: "Discover Events | Gee8",
  description: "Explore upcoming events on Gee8.",
};

async function EventsContent() {
  let events: Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    event_date: string | null;
    start_time: string | null;
    venue: string | null;
    banner_url: string | null;
  }> = [];

  let loadFailed = false;

  try {
    const supabase = createAdminClient();

    const { data, error } = await supabase
      .from("events")
      .select(
        "id,name,slug,description,event_date,start_time,venue,banner_url"
      )
      .eq("status", "published")
      .order("event_date", { ascending: true });

    if (error) {
      console.error("Gee8 public events query failed:", error);
      loadFailed = true;
    } else {
      events = data || [];
    }
  } catch (error) {
    console.error("Gee8 events page failed:", error);
    loadFailed = true;
  }

  return (
    <>
      <section className="bg-[#242424] px-6 py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-orange-300">
            <Sparkles size={14} />
            Discover experiences with Gee8
          </div>

          <h1 className="mt-7 max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
            Find your next event.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-8 text-gray-300">
            Discover experiences, connect with people and find
            events worth looking forward to.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#e76b24]">
              Explore Gee8
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Upcoming events
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Discover what's happening.
            </p>
          </div>

          {!loadFailed && (
            <span className="rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-[#e76b24]">
              {events.length} {events.length === 1 ? "event" : "events"}
            </span>
          )}
        </div>

        {loadFailed ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
            <CalendarDays
              className="mx-auto text-[#e76b24]"
              size={44}
            />
            <h3 className="mt-5 text-xl font-bold">
              Something exciting is coming.
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              We're refreshing our event listings. Please check
              back shortly to discover the latest experiences.
            </p>
            <Link
              href="/"
              className="mt-7 inline-flex rounded-xl bg-[#242424] px-6 py-3 text-sm font-semibold text-white hover:bg-black"
            >
              Back to home
            </Link>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-20 text-center shadow-sm">
            <CalendarDays
              className="mx-auto text-[#e76b24]"
              size={44}
            />
            <h3 className="mt-5 text-xl font-bold">
              New experiences are on the way.
            </h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
              There are no published events just yet. Check back
              soon for exciting events on Gee8.
            </p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="group overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                {event.banner_url ? (
                  <img
                    src={event.banner_url}
                    alt={event.name}
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center bg-[#242424]">
                    <span className="text-5xl font-bold text-white">
                      Gee<span className="text-[#e76b24]">8</span>
                    </span>
                  </div>
                )}

                <div className="p-6">
                  <h3 className="text-xl font-bold text-[#242424]">
                    {event.name}
                  </h3>

                  {event.description && (
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-500">
                      {event.description}
                    </p>
                  )}

                  <div className="mt-5 space-y-3 text-sm text-gray-500">
                    {event.event_date && (
                      <p className="flex items-center gap-2">
                        <CalendarDays
                          size={16}
                          className="shrink-0 text-[#e76b24]"
                        />
                        {new Date(
                          `${event.event_date}T00:00:00`
                        ).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                        {event.start_time
                          ? ` · ${event.start_time.slice(0, 5)}`
                          : ""}
                      </p>
                    )}

                    {event.venue && (
                      <p className="flex items-center gap-2">
                        <MapPin
                          size={16}
                          className="shrink-0 text-[#e76b24]"
                        />
                        {event.venue}
                      </p>
                    )}
                  </div>

                  <Link
                    href={`/e/${event.slug}`}
                    className="mt-7 inline-flex items-center gap-2 font-semibold text-[#e76b24] hover:underline"
                  >
                    View event
                    <ArrowUpRight size={17} />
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
            <Link href="/" className="hover:text-[#e76b24]">
              Home
            </Link>
            <Link href="/events" className="text-[#e76b24]">
              Events
            </Link>
            <Link href="/about" className="hover:text-[#e76b24]">
              About
            </Link>
          </div>
        </nav>
      </header>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-6 py-20 text-center text-gray-500">
            Discovering events...
          </div>
        }
      >
        <EventsContent />
      </Suspense>

      <footer className="bg-[#242424] px-6 py-8 text-center text-sm text-gray-400">
        © 2026 Gee8. All rights reserved.
      </footer>
    </main>
  );
}
