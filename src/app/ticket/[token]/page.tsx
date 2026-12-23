
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import TicketQRCode from "./TicketQRCode";
import GuestInvitationForm from "./GuestInvitationForm";

async function TicketContent({ token }: { token: string }) {
  const supabase = createAdminClient();

  const { data: ticket, error } = await supabase
    .from("tickets")
    .select(
      "id, ticket_number, ticket_token, full_name, email, phone, ticket_type, status, event_id"
    )
    .eq("ticket_token", token)
    .maybeSingle();

  if (error || !ticket) notFound();

  const { data: event } = await supabase
    .from("events")
    .select(
      "name, event_date, start_time, venue, banner_url, event_logo_url, max_guests"
    )
    .eq("id", ticket.event_id)
    .maybeSingle();

  if (!event) notFound();

  const { count: guestsUsed } = await supabase
    .from("guest_invitations")
    .select("id", { count: "exact", head: true })
    .eq("primary_ticket_id", ticket.id);

  const checkedIn = ticket.status === "checked_in";
  const cancelled = ticket.status === "cancelled";
  const isPrimary = ticket.ticket_type === "primary";

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-4 py-10">
      <div className="mx-auto max-w-xl">
        <div className="mb-7 text-center">
          <p className="text-sm font-bold tracking-[0.2em] text-[#e76b24]">
            GEE8
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#242424]">
            Your event ticket
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Keep this ticket safe and present it at the event entrance.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          {event.banner_url && (
            <div className="h-48 w-full overflow-hidden bg-gray-100">
              <img
                src={event.banner_url}
                alt={event.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-8">
            <div className="border-b border-dashed border-gray-200 pb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Event
              </p>

              <h2 className="mt-2 text-2xl font-bold text-gray-900">
                {event.name}
              </h2>

              <div className="mt-4 space-y-2 text-sm text-gray-600">
                {event.event_date && (
                  <p>
                    <strong>Date:</strong>{" "}
                    {new Date(
                      `${event.event_date}T00:00:00`
                    ).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                )}

                {event.start_time && (
                  <p>
                    <strong>Time:</strong> {event.start_time.slice(0, 5)}
                  </p>
                )}

                {event.venue && (
                  <p>
                    <strong>Venue:</strong> {event.venue}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-b border-dashed border-gray-200 py-6">
              <div>
                <p className="text-xs text-gray-400">Attendee</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {ticket.full_name}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Ticket number</p>
                <p className="mt-1 font-semibold text-gray-900">
                  #{ticket.ticket_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Ticket type</p>
                <p className="mt-1 font-semibold capitalize text-gray-900">
                  {ticket.ticket_type}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400">Status</p>
                <p
                  className={`mt-1 font-semibold ${
                    checkedIn
                      ? "text-green-700"
                      : cancelled
                        ? "text-red-600"
                        : "text-[#e76b24]"
                  }`}
                >
                  {checkedIn
                    ? "Checked in"
                    : cancelled
                      ? "Cancelled"
                      : "Valid"}
                </p>
              </div>
            </div>

            <div className="pt-6">
              {cancelled ? (
                <div className="rounded-xl bg-red-50 p-4 text-center text-sm text-red-700">
                  This ticket has been cancelled and cannot be used.
                </div>
              ) : (
                <>
                  <TicketQRCode token={ticket.ticket_token} />

                  {checkedIn && (
                    <p className="mt-4 text-center text-sm font-medium text-green-700">
                      This ticket has already been checked in.
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {isPrimary && !cancelled && !checkedIn && (
          <GuestInvitationForm
            primaryTicketToken={ticket.ticket_token}
            maxGuests={event.max_guests}
            guestsUsed={guestsUsed ?? 0}
          />
        )}

        <p className="mt-6 text-center text-xs text-gray-400">
          Powered by Gee8
        </p>
      </div>
    </main>
  );
}

async function TicketPageContent({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <TicketContent token={token} />;
}

export default function TicketPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-10 text-center">Loading ticket...</main>}>
      <TicketPageContent params={params} />
    </Suspense>
  );
}
