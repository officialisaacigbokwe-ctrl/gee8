
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import {
  ShieldCheck,
  Users,
  CalendarDays,
  Ticket,
  ScanLine,
  ArrowLeft,
  Code2,
  Headset,
  BarChart3,
} from "lucide-react";

export const instant = false;

export default async function PlatformDashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, platform_role")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    !["platform_owner", "platform_admin", "analyst"].includes(
      profile.platform_role
    )
  ) {
    redirect("/admin");
  }

  const [admins, events, tickets, checkins] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("checkins")
      .select("id", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Registered admins and users", value: admins.count ?? 0, icon: Users },
    { label: "Events created", value: events.count ?? 0, icon: CalendarDays },
    { label: "Tickets issued", value: tickets.count ?? 0, icon: Ticket },
    { label: "Successful check-ins", value: checkins.count ?? 0, icon: ScanLine },
  ];

  const roles = [
    { name: "Platform owner", description: "Full platform oversight and control.", icon: ShieldCheck },
    { name: "Platform administrator", description: "Manage platform operations and accounts.", icon: Users },
    { name: "Developer", description: "Technical maintenance and development.", icon: Code2 },
    { name: "Support", description: "Assist event organisers and attendees.", icon: Headset },
    { name: "Analyst", description: "View platform reports and performance.", icon: BarChart3 },
    { name: "Event administrator", description: "Manage assigned events and tickets.", icon: CalendarDays },
  ];

  return (
    <main className="min-h-screen bg-[#f5f5f4] text-[#202020]">
      <header className="flex items-center justify-between border-b border-white/10 bg-[#242424] px-6 py-5 text-white md:px-10">
        <Link href="/admin" className="text-2xl font-bold">
          GEE<span className="text-orange-400">8</span>
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-gray-300 sm:block">
            Platform control centre
          </span>
          <form action={signOut}>
            <button className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10">
              Sign out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 md:px-10">
        <Link
          href="/admin"
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#e76b24]"
        >
          <ArrowLeft size={16} /> Event admin dashboard
        </Link>

        <Link href="/platform/users">
  Account management
</Link>

        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-[#d86625]">
            Gee8 Central Management
          </p>
          <h1 className="text-3xl font-bold md:text-4xl">
            Platform overview
          </h1>
          <p className="mt-2 text-gray-500">
            Monitor platform activity, accounts, events and ticket access.
          </p>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-black/5 bg-white p-6 shadow-sm"
              >
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#e76b24]">
                  <Icon size={21} />
                </div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="mt-2 text-3xl font-bold">{stat.value}</p>
              </div>
            );
          })}
        </section>

        <section className="mt-9 rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold">Platform access roles</h2>
          <p className="mt-1 text-sm text-gray-500">
            Gee8 separates central platform responsibilities from event-level administration.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {roles.map((role) => {
              const Icon = role.icon;

              return (
                <div key={role.name} className="rounded-xl border border-gray-100 p-5">
                  <Icon className="mb-4 text-[#e76b24]" size={23} />
                  <h3 className="font-semibold">{role.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {role.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-6 rounded-2xl bg-[#242424] p-6 text-white md:p-8">
          <ShieldCheck className="mb-4 text-orange-400" size={28} />
          <h2 className="text-xl font-bold">Central platform security</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-300">
            Platform roles are assigned centrally. Event administrators cannot
            grant themselves platform privileges. Access to platform data is
            restricted by Supabase authentication and database policies.
          </p>
        </div>
      </div>
    </main>
  );
}
