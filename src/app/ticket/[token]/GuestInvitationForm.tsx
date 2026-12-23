
"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { inviteGuest } from "./guest-actions";

type GuestResult = {
  success: boolean;
  message: string;
  ticket_token?: string;
  ticket_number?: number;
  guest_name?: string;
  guests_remaining?: number;
};

export default function GuestInvitationForm({
  primaryTicketToken,
  maxGuests,
  guestsUsed,
}: {
  primaryTicketToken: string;
  maxGuests: number;
  guestsUsed: number;
}) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<GuestResult | null>(null);

  const remaining = Math.max(maxGuests - guestsUsed, 0);

  function submitGuest(formData: FormData) {
    setResult(null);

    startTransition(async () => {
      try {
        const response = await inviteGuest(
          primaryTicketToken,
          formData
        );

        setResult(response as GuestResult);
      } catch {
        setResult({
          success: false,
          message: "Unable to create the guest ticket. Please try again.",
        });
      }
    });
  }

  if (maxGuests <= 0) {
    return null;
  }

  return (
    <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Invite your guests
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Add guests and generate individual entry tickets for them.
          </p>
        </div>

        <span className="shrink-0 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#e76b24]">
          {remaining} remaining
        </span>
      </div>

      {remaining > 0 && (
        <form action={submitGuest} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Guest's full name
            </label>

            <input
              name="full_name"
              required
              maxLength={120}
              placeholder="Enter guest's name"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#e76b24]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Guest's email
            </label>

            <input
              name="email"
              type="email"
              required
              maxLength={254}
              placeholder="guest@example.com"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#e76b24]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Phone number (optional)
            </label>

            <input
              name="phone"
              type="tel"
              maxLength={30}
              placeholder="Guest's phone number"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#e76b24]"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-[#e76b24] px-5 py-3 font-semibold text-white disabled:opacity-50"
          >
            {isPending ? "Creating ticket..." : "Create guest ticket"}
          </button>
        </form>
      )}

      {remaining === 0 && (
        <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
          You have used all your available guest invitations.
        </p>
      )}

      {result && (
        <div
          className={`mt-5 rounded-xl border p-4 ${
            result.success
              ? "border-green-200 bg-green-50"
              : "border-red-200 bg-red-50"
          }`}
        >
          <p className="font-semibold text-gray-900">
            {result.success ? "Guest ticket created" : "Unable to invite guest"}
          </p>

          <p className="mt-1 text-sm text-gray-700">
            {result.message}
          </p>

          {result.success && result.ticket_token && (
            <div className="mt-4">
              <p className="text-sm text-gray-700">
                Ticket #{result.ticket_number} for {result.guest_name}
              </p>

              <Link
                href={`/ticket/${result.ticket_token}`}
                className="mt-3 inline-flex rounded-xl bg-[#242424] px-4 py-3 text-sm font-semibold text-white"
              >
                Open guest ticket
              </Link>

              <p className="mt-3 break-all text-xs text-gray-500">
                Share this ticket link with your guest:
                <br />
                {typeof window !== "undefined"
                  ? `${window.location.origin}/ticket/${result.ticket_token}`
                  : `/ticket/${result.ticket_token}`}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
