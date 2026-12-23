
"use client";

import { useState } from "react";
import { importAttendees } from "./actions";
import { Upload, FileSpreadsheet } from "lucide-react";

type Attendee = {
  full_name: string;
  email: string;
  phone?: string;
};

export default function AttendeeImport({
  eventId,
}: {
  eventId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function parseCSV(text: string): Attendee[] {
    const rows = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(Boolean);

    if (rows.length < 2) {
      throw new Error("The CSV file has no attendee records.");
    }

    const headers = rows[0].split(",").map((value) =>
      value.trim().toLowerCase().replace(/^"|"$/g, "")
    );

    const nameIndex = headers.findIndex((h) =>
      ["full_name", "name", "fullname"].includes(h)
    );

    const emailIndex = headers.findIndex((h) => h === "email");
    const phoneIndex = headers.findIndex((h) => h === "phone");

    if (nameIndex === -1 || emailIndex === -1) {
      throw new Error("Your CSV needs full_name and email columns.");
    }

    return rows.slice(1).map((row) => {
      const values = row.split(",").map((value) =>
        value.trim().replace(/^"|"$/g, "")
      );

      return {
        full_name: values[nameIndex] || "",
        email: values[emailIndex] || "",
        phone: phoneIndex >= 0 ? values[phoneIndex] || "" : "",
      };
    }).filter((item) => item.full_name && item.email);
  }

  async function handleImport(file?: File) {
    if (!file) return;

    setLoading(true);
    setMessage("");

    try {
      const attendees = parseCSV(await file.text());

      const result = await importAttendees(eventId, attendees);

      setMessage(
        `Import complete: ${result.added} added, ${result.skipped} skipped.`
      );
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Import failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <FileSpreadsheet className="text-[#e76b24]" size={23} />
        <div>
          <h2 className="font-bold">Import attendees</h2>
          <p className="text-sm text-gray-500">
            Upload a CSV spreadsheet.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-[#f7f6f4] p-4 text-sm text-gray-600">
        Your CSV must contain these columns:

        <p className="mt-2 font-mono text-xs">
          full_name,email,phone
        </p>

        The phone column is optional. Existing email addresses are skipped.
      </div>

      <label className="mt-5 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-6 text-sm font-semibold transition hover:border-[#e76b24]">
        <Upload size={18} />
        {loading ? "Importing..." : "Choose CSV file"}
        <input
          type="file"
          accept=".csv,text/csv"
          disabled={loading}
          className="hidden"
          onChange={(event) => {
            handleImport(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </label>

      {message && (
        <p className="mt-4 rounded-lg bg-orange-50 p-3 text-sm text-gray-700">
          {message}
        </p>
      )}
    </section>
  );
}
