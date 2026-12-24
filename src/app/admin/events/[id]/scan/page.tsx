
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getEventAdminContext } from "@/lib/events/get-event-admin-context";
import { createAdminClient } from "@/lib/supabase/admin";
import ScanTicket from "./ScanTicket";

async function ScannerContent({ id }: { id: string }) {
  const context = await getEventAdminContext(id);

  if (!context.ok) {
    if (context.status === "unauthenticated") {
      redirect("/auth/login");
    }

    if (context.status === "inactive") {
      redirect("/admin");
    }

    notFound();
  }

  const admin = createAdminClient();

  const { data: event, error } = await admin
    .from("events")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();

  if (error || !event) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <Link
          href={`/admin/events/${id}`}
          className="text-sm font-medium text-gray-500 hover:text-[#e76b24]"
        >
          ← Back to event
        </Link>

        <div className="mb-7 mt-6">
          <p className="text-sm font-semibold text-[#e76b24]">
            EVENT CHECK-IN
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#242424]">
            Ticket scanner
          </h1>

          <p className="mt-2 text-gray-600">{event.name}</p>
        </div>

        <ScanTicket eventId={event.id} />
      </div>
    </main>
  );
}

async function ScannerPageContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ScannerContent id={id} />;
}

export default function ScannerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="p-10">Loading scanner...</main>}>
      <ScannerPageContent params={params} />
    </Suspense>
  );
}
