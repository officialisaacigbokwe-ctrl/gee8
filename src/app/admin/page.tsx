
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import {
  CalendarDays,
  Ticket,
  Users,
  Plus,
  Settings,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import { Suspense } from "react";
import { io } from "next/cache";

async function Dashboard() {
  await io();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, platform_role")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    return <main className="p-10">Unable to load your profile. Please sign in again.</main>;
  }

  const { data: events } = await supabase
    .from("events")
    .select("id, name, status, event_date, venue")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });

  const ids = (events || []).map((event) => event.id);

  let ticketCount = 0;
  let checkinCount = 0;

  if (ids.length) {
    const [tickets, checkins] = await Promise.all([
      supabase.from("tickets").select("id", { count: "exact", head: true }).in("event_id", ids),
      supabase.from("checkins").select("id", { count: "exact", head: true }).in("event_id", ids),
    ]);

    ticketCount = tickets.count || 0;
    checkinCount = checkins.count || 0;
  }

  const stats = [
    { label: "My events", value: events?.length || 0, icon: CalendarDays },
    { label: "Tickets issued", value: ticketCount, icon: Ticket },
    { label: "Attendees checked in", value: checkinCount, icon: Users },
  ];

  return (
    <main className="min-h-screen bg-[#f5f5f4] text-[#202020]">
      <header className="flex items-center justify-between border-b border-black/10 bg-white px-6 py-5 md:px-10">
        <Link href="/admin" className="text-2xl font-bold">Gee8</Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-gray-500 sm:block">
            {profile.full_name || user.email}
          </span>
          <form action={signOut}>
            <button className="rounded-lg border px-4 py-2 text-sm">Sign out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 md:px-10">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#d86625]">Workspace</p>
            <h1 className="text-3xl font-bold md:text-4xl">
              Welcome back, {profile.full_name?.split(" ")[0] || "Admin"}.
            </h1>
            <p className="mt-2 text-gray-500">Manage your events, attendees and ticket access.</p>
          </div>
          <Link href="/admin/events/new" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e76b24] px-5 py-3 font-semibold text-white hover:bg-[#cf5818]">
            <Plus size={19} /> Create event
          </Link>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#e76b24]">
                  <Icon size={21} />
                </div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="mt-1 text-3xl font-bold">{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-9 rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Your events</h2>
              <p className="mt-1 text-sm text-gray-500">Manage events created in your workspace.</p>
            </div>
            <Link href="/admin/events" className="text-sm font-semibold text-[#d86625]">
              View all events →
            </Link>
          </div>

          {events?.length ? (
            <div className="divide-y divide-gray-100">
              {events.map((event) => (
                <div key={event.id} className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-semibold">{event.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {event.event_date || "Date not set"}{event.venue ? ` · ${event.venue}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-600">{event.status}</span>
                    <Link href={`/admin/events/${event.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#d86625]">
                      Manage <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-[#faf8f6] px-5 py-12 text-center">
              <CalendarDays className="mx-auto mb-4 text-gray-400" size={35} />
              <h3 className="font-semibold">No events yet</h3>
              <p className="mt-2 text-sm text-gray-500">Create your first event to get started.</p>
              <Link href="/admin/events/new" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#d86625]">
                <Plus size={18} /> Create event
              </Link>
            </div>
          )}
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2">
          <Link href="/admin/events" className="flex items-center justify-between rounded-2xl border bg-white p-6 hover:border-orange-200">
            <div>
              <h3 className="font-bold">Event workspace</h3>
              <p className="mt-1 text-sm text-gray-500">View and manage all your events.</p>
            </div>
            <CalendarDays className="text-[#e76b24]" />
          </Link>
          <Link href="/admin/settings" className="flex items-center justify-between rounded-2xl border bg-white p-6 hover:border-orange-200">
            <div>
              <h3 className="font-bold">Account settings</h3>
              <p className="mt-1 text-sm text-gray-500">Manage your workspace profile.</p>
            </div>
            <Settings className="text-[#e76b24]" />
          </Link>
        </section>

        {profile.platform_role === "platform_owner" && (
          <Link href="/platform" className="mt-6 flex items-center justify-between rounded-2xl bg-[#252525] p-6 text-white">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-orange-400" size={25} />
              <div>
                <h3 className="font-bold">Platform control centre</h3>
                <p className="mt-1 text-sm text-gray-300">Access Gee8-wide administration and statistics.</p>
              </div>
            </div>
            <ArrowUpRight />
          </Link>
        )}
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f5f4] p-8">Loading your dashboard...</div>}>
      <Dashboard />
    </Suspense>
  );
}
