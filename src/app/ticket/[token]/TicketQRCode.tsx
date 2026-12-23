"use client";

import { QRCodeSVG } from "qrcode.react";

export default function TicketQRCode({
  token,
}: {
  token: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white p-6">
      <div className="rounded-xl bg-white p-3">
        <QRCodeSVG
          value={token}
          size={220}
          level="H"
          includeMargin
        />
      </div>

      <p className="mt-4 text-center text-sm font-semibold text-gray-900">
        Your entry QR code
      </p>

      <p className="mt-1 text-center text-xs text-gray-500">
        Present this code to the event organiser at the entrance.
      </p>
    </div>
  );
}