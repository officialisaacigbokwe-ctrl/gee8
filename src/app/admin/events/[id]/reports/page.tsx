
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";
import { createAdminClient } from "@/lib/supabase/admin";
import ExportReport from "./ExportReport";

type Ticket = {
  id: string;
  ticket_number: number;
  full_name: string;
  email: string | null;
  phone: string | null;
  ticket_type: string;
  status: string;
  issued_at: string;
};

async function ReportsContent({ id }: { id: string }) {
  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") {
      redirect("/auth/login");
    }

    if (context.status === "inactive") {
      redirect("/admin");
    }

    notFound();
  }

  const admin = createAdminClient();

  const { data: event, error: eventError } = await admin
    .from("events")
    .select("id, name, event_date, venue")
    .eq("id", id)
    .maybeSingle();

  if (eventError || !event) notFound();

  const { data: ticketData, error: ticketError } = await admin
    .from("tickets")
    .select(
      "id, ticket_number, full_name, email, phone, ticket_type, status, issued_at"
    )
    .eq("event_id", id)
    .order("issued_at", { ascending: false });

  if (ticketError) {
    console.error("Ticket report loading error:", ticketError);
    throw new Error("Unable to load event ticket reports.");
  }

  const tickets = (ticketData ?? []) as Ticket[];

  const total = tickets.length;
  const checkedIn = tickets.filter(
    (ticket) => ticket.status === "checked_in"
  ).length;
  const issued = tickets.filter(
    (ticket) => ticket.status === "issued"
  ).length;
  const cancelled = tickets.filter(
    (ticket) => ticket.status === "cancelled"
  ).length;
  const guests = tickets.filter(
    (ticket) => ticket.ticket_type === "guest"
  ).length;

  const attendanceRate =
    total > 0 ? Math.round((checkedIn / total) * 100) : 0;

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-4 py-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href={`/admin/events/${id}`}
          className="text-sm font-medium text-gray-500 hover:text-[#e76b24]"
        >
          ← Back to event
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-[#e76b24]">
              EVENT ANALYTICS
            </p>

            <h1 className="mt-2 text-3xl font-bold text-[#242424]">
              Event reports
            </h1>

            <p className="mt-2 text-gray-600">{event.name}</p>

            {event.event_date && (
              <p className="mt-1 text-sm text-gray-500">
                {new Date(`${event.event_date}T00:00:00`).toLocaleDateString(
                  "en-NG",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )}
                {event.venue ? ` · ${event.venue}` : ""}
              </p>
            )}
          </div>

          <ExportReport tickets={tickets} eventName={event.name} />
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Total tickets" value={total} />
          <StatCard label="Checked in" value={checkedIn} />
          <StatCard label="Awaiting check-in" value={issued} />
          <StatCard label="Cancelled" value={cancelled} />
          <StatCard label="Guest tickets" value={guests} />
          <StatCard label="Attendance rate" value={`${attendanceRate}%`} />
        </section>

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Attendance progress
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Check-ins compared with all ticket records.
              </p>
            </div>

            <p className="text-2xl font-bold text-[#e76b24]">
              {attendanceRate}%
            </p>
          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-[#e76b24]"
              style={{ width: `${attendanceRate}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-gray-500">
            {checkedIn} of {total} tickets checked in.
          </p>
        </section>

        <section className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5">
            <h2 className="text-lg font-bold text-gray-900">
              Attendee records
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              The latest ticket records for this event.
            </p>
          </div>

          {tickets.length === 0 ? (
            <p className="p-8 text-center text-sm text-gray-500">
              No tickets have been issued for this event yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Ticket</th>
                    <th className="px-5 py-4">Attendee</th>
                    <th className="px-5 py-4">Contact</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {tickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="px-5 py-4 font-semibold">
                        #{ticket.ticket_number}
                      </td>

                      <td className="px-5 py-4">{ticket.full_name}</td>

                      <td className="px-5 py-4 text-gray-500">
                        <div>{ticket.email || "—"}</div>
                        <div>{ticket.phone || ""}</div>
                      </td>

                      <td className="px-5 py-4 capitalize">
                        {ticket.ticket_type}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            ticket.status === "checked_in"
                              ? "bg-green-100 text-green-700"
                              : ticket.status === "cancelled"
                                ? "bg-red-100 text-red-700"
                                : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {ticket.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-3 text-3xl font-bold text-[#242424]">{value}</p>
    </div>
  );
}

async function ReportsPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReportsContent id={id} />;
}

export default function ReportsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-10">Loading reports...</main>}>
      <ReportsPageContent params={params} />
    </Suspense>
  );
}
