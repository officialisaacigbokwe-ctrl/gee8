
"use client";

type ReportTicket = {
  ticket_number: number;
  full_name: string;
  email: string | null;
  phone: string | null;
  ticket_type: string;
  status: string;
  issued_at: string;
};

export default function ExportReport({
  tickets,
  eventName,
}: {
  tickets: ReportTicket[];
  eventName: string;
}) {
  function exportCSV() {
    const headers = [
      "Ticket Number",
      "Attendee Name",
      "Email",
      "Phone",
      "Ticket Type",
      "Ticket Status",
      "Date Issued",
    ];

    const rows = tickets.map((ticket) => [
      ticket.ticket_number,
      ticket.full_name,
      ticket.email ?? "",
      ticket.phone ?? "",
      ticket.ticket_type,
      ticket.status,
      ticket.issued_at,
    ]);

    const escapeCSV = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${eventName.replace(/[^a-z0-9]/gi, "-").toLowerCase()}-attendee-report.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  return (
    <button
      type="button"
      onClick={exportCSV}
      disabled={tickets.length === 0}
      className="rounded-xl bg-[#e76b24] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      Download attendee report
    </button>
  );
}
