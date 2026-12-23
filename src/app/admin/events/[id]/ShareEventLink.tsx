"use client";

import { useState } from "react";
import { Copy, Check, ExternalLink } from "lucide-react";

export default function ShareEventLink({
  slug,
}: {
  slug: string;
}) {
  const [copied, setCopied] = useState(false);

  const eventUrl =
    `${process.env.NEXT_PUBLIC_SITE_URL || window.location.origin}/e/${slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(eventUrl);
      setCopied(true);

      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy your event link:", eventUrl);
    }
  }

  return (
    <div className="rounded-2xl border border-orange-200 bg-orange-50 p-5">
      <div className="mb-3">
        <h2 className="font-semibold text-gray-900">
          Share your event
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Copy this link and share it with your attendees.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-600">
          <span className="truncate">{eventUrl}</span>
        </div>

        <button
          type="button"
          onClick={copyLink}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#e76b24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#cf5c1c]"
        >
          {copied ? (
            <>
              <Check size={17} />
              Copied!
            </>
          ) : (
            <>
              <Copy size={17} />
              Copy link
            </>
          )}
        </button>

        <a
          href={`/e/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          <ExternalLink size={17} />
          Preview
        </a>
      </div>
    </div>
  );
}