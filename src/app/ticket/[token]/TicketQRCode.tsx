
"use client";

import { useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download } from "lucide-react";

export default function TicketQRCode({
  token,
}: {
  token: string;
}) {
  const qrRef = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState("");

  function downloadQRCode() {
    const canvas = qrRef.current?.querySelector("canvas");

    if (!canvas) {
      setMessage("Unable to prepare your QR code. Please try again.");
      return;
    }

    try {
      const link = document.createElement("a");
      link.download = `Gee8-Ticket-${token.slice(0, 8)}.png`;
      link.href = canvas.toDataURL("image/png");
      document.body.appendChild(link);
      link.click();
      link.remove();

      setMessage("Your ticket QR code has been downloaded.");
    } catch {
      setMessage("Download failed. Please try again.");
    }
  }

  return (
    <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white p-6">
      <div ref={qrRef} className="rounded-xl bg-white p-3">
        <QRCodeCanvas
          value={token}
          size={260}
          level="H"
          includeMargin
          imageSettings={{
            excavate: false,
            height: 0,
            width: 0,
            src: "",
          }}
        />
      </div>

      <p className="mt-4 text-center text-sm font-semibold text-gray-900">
        Your entry QR code
      </p>

      <p className="mt-1 text-center text-xs text-gray-500">
        Save this code to your phone and present it at the event entrance.
      </p>

      <button
        type="button"
        onClick={downloadQRCode}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#e76b24] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#cf5b1b]"
      >
        <Download size={17} />
        Download my QR code
      </button>

      {message && (
        <p role="status" className="mt-3 text-center text-xs text-gray-600">
          {message}
        </p>
      )}
    </div>
  );
}
