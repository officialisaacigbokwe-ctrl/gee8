"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { checkInTicket } from "./actions";

type ScanResult = {
  success: boolean;
  status: string;
  message: string;
  ticket_number?: number;
  full_name?: string;
  ticket_type?: string;
};

export default function ScanTicket({
  eventId,
}: {
  eventId: string;
}) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const processingRef = useRef(false);

  const [result, setResult] = useState<ScanResult | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [scannerReady, setScannerReady] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function processTicket(token: string) {
    if (processingRef.current) return;

    processingRef.current = true;
    setResult(null);

    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }

      startTransition(async () => {
        try {
          const response = (await checkInTicket(
            eventId,
            token.trim()
          )) as ScanResult;

          setResult(response);
        } catch {
          setResult({
            success: false,
            status: "error",
            message: "Something went wrong. Please try again.",
          });
        } finally {
          processingRef.current = false;
        }
      });
    } catch {
      processingRef.current = false;
      setResult({
        success: false,
        status: "error",
        message: "Unable to process this scan. Try entering the code manually.",
      });
    }
  }

  async function startScanner() {
    try {
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode("gee8-qr-reader");
      }

      if (scannerRef.current.isScanning) return;

      setResult(null);

      await scannerRef.current.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 240, height: 240 },
        },
        (decodedText) => {
          void processTicket(decodedText);
        },
        () => {}
      );

      setScannerReady(true);
    } catch {
      setResult({
        success: false,
        status: "camera_error",
        message:
          "Camera access failed. Allow camera permission or enter the ticket code manually.",
      });
    }
  }

  async function stopScanner() {
    try {
      if (scannerRef.current?.isScanning) {
        await scannerRef.current.stop();
      }
      setScannerReady(false);
    } catch {
      // The scanner may already have stopped.
    }
  }

  useEffect(() => {
    return () => {
      const scanner = scannerRef.current;

      if (scanner?.isScanning) {
        void scanner.stop().catch(() => {});
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="text-lg font-bold text-gray-900">
          Scan attendee QR code
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Use your device camera to scan the attendee's Gee8 ticket.
        </p>

        <div
          id="gee8-qr-reader"
          className="mx-auto mt-5 min-h-[260px] max-w-md overflow-hidden rounded-xl"
        />

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startScanner}
            disabled={scannerReady || isPending}
            className="rounded-xl bg-[#e76b24] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            Start camera
          </button>

          <button
            type="button"
            onClick={stopScanner}
            disabled={!scannerReady}
            className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 disabled:opacity-50"
          >
            Stop camera
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <h2 className="font-bold text-gray-900">
          Enter ticket code manually
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Use this if the camera is unavailable.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void processTicket(manualCode);
          }}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <input
            value={manualCode}
            onChange={(event) => setManualCode(event.target.value)}
            placeholder="Paste ticket QR code"
            className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#e76b24]"
          />

          <button
            type="submit"
            disabled={!manualCode.trim() || isPending}
            className="rounded-xl bg-[#242424] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            Verify ticket
          </button>
        </form>
      </div>

      {isPending && (
        <div className="rounded-xl bg-gray-100 p-4 text-center text-sm text-gray-600">
          Verifying ticket...
        </div>
      )}

      {result && (
        <div
          className={`rounded-2xl border p-5 ${
            result.success
              ? "border-green-200 bg-green-50"
              : "border-red-200 bg-red-50"
          }`}
        >
          <p
            className={`text-lg font-bold ${
              result.success ? "text-green-800" : "text-red-800"
            }`}
          >
            {result.success
              ? "Check-in successful"
              : result.status === "already_checked_in"
                ? "Already checked in"
                : "Check-in unsuccessful"}
          </p>

          <p className="mt-2 text-sm text-gray-700">
            {result.message}
          </p>

          {result.full_name && (
            <div className="mt-4 border-t border-current/10 pt-4 text-sm">
              <p>
                <strong>Attendee:</strong> {result.full_name}
              </p>

              {result.ticket_number !== undefined && (
                <p className="mt-1">
                  <strong>Ticket:</strong> #{result.ticket_number}
                </p>
              )}

              {result.ticket_type && (
                <p className="mt-1 capitalize">
                  <strong>Type:</strong> {result.ticket_type}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setResult(null);
              setManualCode("");
              processingRef.current = false;
            }}
            className="mt-5 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700"
          >
            Scan next ticket
          </button>
        </div>
      )}
    </div>
  );
}