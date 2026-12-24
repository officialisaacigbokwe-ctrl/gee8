
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  assignEventAdmin,
  removeEventAdmin,
} from "./actions";

export const instant = false;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    success?: string;
    error?: string;
  }>;
};

export default async function EventAdminsPage({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const query = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: role } = await supabase.rpc("current_platform_role");

  if (role !== "platform_owner") redirect("/admin");

  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select("id,name,created_by,status")
    .eq("id", id)
    .maybeSingle();

  if (!event) notFound();

  const { data: assigned } = await admin
    .from("event_admins")
    .select("user_id")
    .eq("event_id", id);

  const assignedIds = (assigned || []).map((item) => item.user_id);

  const { data: profiles } = await admin
    .from("profiles")
    .select("id,full_name,platform_role,account_status")
    .eq("account_status", "active")
    .neq("id", event.created_by)
    .order("full_name");

  const available = (profiles || []).filter(
    (profile) => !assignedIds.includes(profile.id)
  );

  const { data: assignedProfiles } = assignedIds.length
    ? await admin
        .from("profiles")
        .select("id,full_name,platform_role,account_status")
        .in("id", assignedIds)
    : { data: [] };

  const errors: Record<string, string> = {
    missing_fields: "Please select a user.",
    creator: "The event creator already has access.",
    inactive: "Only active accounts can be assigned.",
    already_assigned: "This user is already assigned.",
    assignment_failed: "Could not assign this user.",
    cannot_remove: "The event creator cannot be removed.",
    removal_failed: "Could not remove this administrator.",
  };

  const messages: Record<string, string> = {
    assigned: "Event administrator assigned successfully.",
    removed: "Event administrator removed successfully.",
  };

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-10 text-[#242424]">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          href="/platform"
          className="text-sm font-medium text-[#976d4b]"
        >
          ← Back to platform dashboard
        </Link>

        <header>
          <p className="text-sm font-semibold uppercase tracking-wider text-[#976d4b]">
            Event administration
          </p>
          <h1 className="mt-2 text-3xl font-bold">{event.name}</h1>
          <p className="mt-2 text-sm text-gray-500">
            Assign and manage the people authorised to administer this event.
          </p>
        </header>

        {query.success && messages[query.success] && (
          <div className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
            {messages[query.success]}
          </div>
        )}

        {query.error && errors[query.error] && (
          <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {errors[query.error]}
          </div>
        )}

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Assign an administrator</h2>
          <p className="mt-1 text-sm text-gray-500">
            Only active platform accounts are available for assignment.
          </p>

          <form
            action={assignEventAdmin}
            className="mt-5 flex flex-col gap-3 sm:flex-row"
          >
            <input type="hidden" name="event_id" value={id} />

            <select
              name="user_id"
              required
              defaultValue=""
              className="min-h-12 flex-1 rounded-xl border border-gray-300 bg-white px-4 text-sm"
            >
              <option value="" disabled>
                Select an active user
              </option>
              {available.map((profile) => (
                <option key={profile.id} value={profile.id}>
                  {profile.full_name || "Unnamed user"} — {profile.platform_role}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={available.length === 0}
              className="min-h-12 rounded-xl bg-[#e76b24] px-6 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Assign administrator
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Assigned administrators</h2>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between gap-4 rounded-xl bg-gray-50 p-4">
              <div>
                <p className="font-semibold">Event creator</p>
                <p className="text-sm text-gray-500">
                  Permanent event ownership
                </p>
              </div>
              <span className="text-xs font-semibold text-green-700">
                OWNER
              </span>
            </div>

            {(assignedProfiles || []).map((profile) => (
              <div
                key={profile.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="font-semibold">
                    {profile.full_name || "Unnamed user"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {profile.platform_role} · {profile.account_status}
                  </p>
                </div>

                <form action={removeEventAdmin}>
                  <input type="hidden" name="event_id" value={id} />
                  <input type="hidden" name="user_id" value={profile.id} />
                  <button
                    type="submit"
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600"
                  >
                    Remove access
                  </button>
                </form>
              </div>
            ))}

            {assignedIds.length === 0 && (
              <p className="py-5 text-center text-sm text-gray-500">
                No additional administrators assigned yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
