
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";
import { createAdminClient } from "@/lib/supabase/admin";
import { cancelTicket } from "./actions";

export const instant = false;

const messages: Record<string, string> = {
  ticket_not_found: "Ticket not found.",
  already_checked_in: "A checked-in ticket cannot be cancelled.",
  already_cancelled: "This ticket has already been cancelled.",
  cancel_failed: "Unable to cancel this ticket. Please try again.",
};

async function TicketsContent({
  id,
  error,
  cancelled,
}: {
  id: string;
  error?: string;
  cancelled?: string;
}) {
  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") redirect("/auth/login");
    notFound();
  }

  const admin = createAdminClient();

  const { data: event, error: eventError } = await admin
    .from("events")
    .select("id,name,event_date,status")
    .eq("id", id)
    .maybeSingle();

  if (eventError || !event) notFound();

  const { data: tickets, error: ticketError } = await admin
    .from("tickets")
    .select(
      "id,ticket_number,full_name,email,ticket_type,status,issued_at"
    )
    .eq("event_id", id)
    .order("issued_at", { ascending: false });

  const ticketList = tickets || [];
  const issued = ticketList.filter(
    (ticket) => ticket.status === "issued"
  ).length;
  const checkedIn = ticketList.filter(
    (ticket) => ticket.status === "checked_in"
  ).length;
  const cancelledCount = ticketList.filter(
    (ticket) => ticket.status === "cancelled"
  ).length;

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-4 py-8 text-[#242424] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Link
          href={`/admin/events/${id}`}
          className="text-sm font-semibold text-[#976d4b] hover:underline"
        >
          ← Back to event
        </Link>

        <div className="mt-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#e76b24]">
            Event management
          </p>
          <h1 className="mt-2 text-3xl font-bold">Tickets</h1>
          <p className="mt-2 text-gray-600">{event.name}</p>
        </div>

        {cancelled && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Ticket successfully cancelled.
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {messages[error] || "Something went wrong."}
          </div>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total tickets", value: ticketList.length },
            { label: "Valid tickets", value: issued },
            { label: "Checked in", value: checkedIn },
            { label: "Cancelled", value: cancelledCount },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-black/5 bg-white p-5"
            >
              <p className="text-sm text-gray-500">{item.label}</p>
              <p className="mt-2 text-3xl font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-black/5 bg-white">
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <h2 className="text-xl font-bold">Issued tickets</h2>
            <p className="mt-1 text-sm text-gray-500">
              View ticket holders and manage ticket validity.
            </p>
          </div>

          {ticketError ? (
            <p className="p-8 text-center text-sm text-red-600">
              Unable to load tickets. Please refresh the page.
            </p>
          ) : ticketList.length === 0 ? (
            <div className="p-10 text-center">
              <h3 className="font-semibold">No tickets issued yet</h3>
              <p className="mt-2 text-sm text-gray-500">
                Tickets will appear here when approved attendees register.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-5 py-4">Ticket</th>
                    <th className="px-5 py-4">Attendee</th>
                    <th className="px-5 py-4">Type</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Issued</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {ticketList.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="px-5 py-4 font-semibold">
                        #{ticket.ticket_number}
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-semibold">{ticket.full_name}</p>
                        <p className="mt-1 text-gray-500">{ticket.email}</p>
                      </td>
                      <td className="px-5 py-4 capitalize">
                        {ticket.ticket_type}
                      </td>
                      <td className="px-5 py-4">
                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold capitalize">
                          {ticket.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-gray-500">
                        {ticket.issued_at
                          ? new Date(ticket.issued_at).toLocaleDateString(
                              "en-NG"
                            )
                          : "—"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {ticket.status === "issued" ? (
                          <form action={cancelTicket}>
                            <input
                              type="hidden"
                              name="event_id"
                              value={id}
                            />
                            <input
                              type="hidden"
                              name="ticket_id"
                              value={ticket.id}
                            />
                            <button
                              type="submit"
                              className="font-semibold text-red-600 hover:underline"
                            >
                              Cancel ticket
                            </button>
                          </form>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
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

export default async function TicketsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; cancelled?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);

  return (
    <Suspense fallback={<div className="p-8">Loading tickets...</div>}>
      <TicketsContent
        id={id}
        error={query.error}
        cancelled={query.cancelled}
      />
    </Suspense>
  );
}
