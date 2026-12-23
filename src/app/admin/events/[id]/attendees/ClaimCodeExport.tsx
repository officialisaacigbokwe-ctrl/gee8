
"use client";

import { useState, useTransition } from "react";
import { generateClaimCodes } from "./claim-actions";

type ClaimCode = {
  name: string;
  email: string;
  claim_code: string;
};

export default function ClaimCodeExport({
  eventId,
}: {
  eventId: string;
}) {
  const [codes, setCodes] = useState<ClaimCode[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function generate() {
    setMessage("");

    startTransition(async () => {
      try {
        const result = await generateClaimCodes(eventId);

        if (!result.success) {
          setMessage(result.message || "Unable to generate codes.");
          return;
        }

        const generatedCodes = (
          result.claim_codes || []
        ) as ClaimCode[];

        setCodes(generatedCodes);

        setMessage(
          generatedCodes.length > 0
            ? `${generatedCodes.length} claim codes generated. Download and distribute them privately.`
            : "No new claim codes were generated. Existing codes are not revealed again."
        );
      } catch {
        setMessage("Something went wrong. Please try again.");
      }
    });
  }

  function download() {
    if (!codes.length) return;

    const escapeCSV = (value: string) =>
      `"${String(value).replace(/"/g, '""')}"`;

    const csv = [
      ["Attendee Name", "Email", "Claim Code"]
        .map(escapeCSV)
        .join(","),
      ...codes.map((code) =>
        [
          code.name,
          code.email,
          code.claim_code,
        ]
          .map(escapeCSV)
          .join(",")
      ),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "gee8-attendee-claim-codes.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <section className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
      <h2 className="font-bold text-gray-900">
        Attendee verification codes
      </h2>

      <p className="mt-2 text-sm text-gray-600">
        Generate private claim codes for approved attendees.
        Each attendee needs their own code to claim a ticket.
      </p>

      <button
        type="button"
        onClick={generate}
        disabled={isPending}
        className="mt-4 rounded-xl bg-[#e76b24] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {isPending ? "Generating..." : "Generate claim codes"}
      </button>

      {message && (
        <p className="mt-3 text-sm text-gray-700">
          {message}
        </p>
      )}

      {codes.length > 0 && (
        <div className="mt-5">
          <div className="mb-3 rounded-xl border border-orange-200 bg-white p-4">
            <p className="text-sm font-semibold text-gray-900">
              {codes.length} new codes generated
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Download this file now. These codes cannot be
              retrieved again after you leave this page.
            </p>
          </div>

          <button
            type="button"
            onClick={download}
            className="rounded-xl bg-[#242424] px-5 py-3 text-sm font-semibold text-white"
          >
            Download claim codes (CSV)
          </button>

          <div className="mt-4 max-h-64 overflow-y-auto rounded-xl border border-gray-200 bg-white">
            {codes.map((code, index) => (
              <div
                key={`${code.email}-${index}`}
                className="border-b border-gray-100 p-3 text-sm last:border-0"
              >
                <p className="font-semibold text-gray-900">
                  {code.name}
                </p>

                <p className="text-gray-500">{code.email}</p>

                <p className="mt-1 font-mono font-bold tracking-wider text-[#e76b24]">
                  {code.claim_code}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
