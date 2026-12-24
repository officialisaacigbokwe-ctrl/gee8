
"use client";

import { useRef, useState, useTransition } from "react";
import { importAttendees } from "./import-actions";

type Attendee = {
  full_name: string;
  email: string;
  phone?: string;
};

type ImportResult = {
  imported: number;
  invalid: number;
  duplicates: number;
  message: string;
};

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (char === '"') {
      if (quoted && text[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (char === "," && !quoted) {
      row.push(value.trim());
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(value.trim());
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value.trim());
  if (row.some((cell) => cell !== "")) rows.push(row);

  return rows;
}

function normalizeHeader(value: string) {
  return value
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
}

export default function AttendeeImport({
  eventId,
}: {
  eventId: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, startTransition] = useTransition();

  async function handleFile(file?: File) {
    setMessage("");
    setResult(null);
    setAttendees([]);

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setMessage("Please select a CSV file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("The CSV file must be smaller than 5 MB.");
      return;
    }

    const text = await file.text();
    const rows = parseCSV(text);

    if (rows.length < 2) {
      setMessage("The CSV file has no attendee records.");
      return;
    }

    const headers = rows[0].map(normalizeHeader);

    const nameIndex = headers.findIndex((h) =>
      ["fullname", "name", "attendeename"].includes(h)
    );

    const emailIndex = headers.findIndex((h) =>
      ["email", "emailaddress"].includes(h)
    );

    const phoneIndex = headers.findIndex((h) =>
      ["phone", "phonenumber", "mobile", "mobilenumber"].includes(h)
    );

    if (nameIndex === -1 || emailIndex === -1) {
      setMessage(
        "Your CSV must contain name and email columns. Phone is optional."
      );
      return;
    }

    const parsed = rows.slice(1).map((row) => ({
      full_name: row[nameIndex] || "",
      email: row[emailIndex] || "",
      phone: phoneIndex === -1 ? "" : row[phoneIndex] || "",
    }));

    const valid = parsed.filter(
      (a) => a.full_name.trim() && a.email.trim()
    );

    if (!valid.length) {
      setMessage("No usable attendee records were found.");
      return;
    }

    if (valid.length > 2000) {
      setMessage("A single import cannot exceed 2,000 attendees.");
      return;
    }

    setAttendees(valid);
    setFileName(file.name);
  }

  function submitImport() {
    if (!attendees.length || pending) return;

    setMessage("");
    setResult(null);

    startTransition(async () => {
      const response = await importAttendees(eventId, attendees);

      if (!response.success) {
        setMessage(response.message || "Import failed.");
        return;
      }

      setResult({
        imported: response.imported || 0,
        invalid: response.invalid || 0,
        duplicates: response.duplicates || 0,
        message: response.message || "Import completed.",
      });

      setAttendees([]);
      setFileName("");

      if (inputRef.current) inputRef.current.value = "";
    });
  }

  return (
    <div className="space-y-5">
      <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
        <div className="text-3xl">📄</div>

        <h3 className="mt-3 font-semibold">
          Upload attendee CSV
        </h3>

        <p className="mt-2 text-sm text-gray-500">
          Supported columns: Name, Email and optional Phone.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="mx-auto mt-5 block max-w-full text-sm"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <button
          type="button"
          onClick={() => {
            const csv =
              "Name,Email,Phone\nJohn Doe,john@example.com,08012345678\nJane Doe,jane@example.com,08098765432";

            const blob = new Blob([csv], {
              type: "text/csv;charset=utf-8;",
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = "gee8-attendee-template.csv";
            link.click();
            URL.revokeObjectURL(url);
          }}
          className="mt-4 text-sm font-semibold text-[#976d4b] hover:underline"
        >
          Download CSV template
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {message}
        </div>
      )}

      {attendees.length > 0 && (
        <div className="rounded-xl border border-gray-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Import preview</h3>
              <p className="mt-1 text-sm text-gray-500">{fileName}</p>
            </div>

            <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-[#c45a1d]">
              {attendees.length} records
            </span>
          </div>

          <div className="mt-4 max-h-64 overflow-auto rounded-lg border border-gray-100">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-gray-50">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {attendees.slice(0, 20).map((a, index) => (
                  <tr key={`${a.email}-${index}`}>
                    <td className="p-3">{a.full_name}</td>
                    <td className="p-3">{a.email}</td>
                    <td className="p-3">{a.phone || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {attendees.length > 20 && (
            <p className="mt-2 text-xs text-gray-500">
              Showing the first 20 records in the preview.
            </p>
          )}

          <button
            type="button"
            disabled={pending}
            onClick={submitImport}
            className="mt-5 w-full rounded-xl bg-[#e76b24] px-5 py-3.5 font-semibold text-white hover:bg-[#cf5d1c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Importing attendees..." : `Import ${attendees.length} attendees`}
          </button>
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-5">
          <h3 className="font-semibold text-green-800">
            Import completed
          </h3>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-green-700">Imported</p>
              <p className="mt-1 text-2xl font-bold text-green-800">
                {result.imported}
              </p>
            </div>

            <div>
              <p className="text-xs text-green-700">Duplicates</p>
              <p className="mt-1 text-2xl font-bold text-green-800">
                {result.duplicates}
              </p>
            </div>

            <div>
              <p className="text-xs text-green-700">Invalid</p>
              <p className="mt-1 text-2xl font-bold text-green-800">
                {result.invalid}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm text-green-800">
            {result.message}
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 text-sm font-semibold text-green-800 underline"
          >
            Refresh attendee list
          </button>
        </div>
      )}
    </div>
  );
}
