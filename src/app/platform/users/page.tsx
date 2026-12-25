
import { Suspense } from "react";
import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateAccountStatus } from "./actions";

export const instant = false;

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-800",
  active: "bg-green-50 text-green-800",
  restricted: "bg-orange-50 text-orange-800",
  suspended: "bg-red-50 text-red-800",
};

async function UsersContent({
  error,
  updated,
}: {
  error?: string;
  updated?: string;
}) {
  await io();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: role, error: roleError } = await supabase.rpc(
    "current_platform_role"
  );

  if (roleError || role !== "platform_owner") {
    redirect("/platform");
  }

  const admin = createAdminClient();

  const { data: users, error: usersError } = await admin
    .from("profiles")
    .select(
      "id,full_name,platform_role,account_status,account_status_reason,created_at"
    )
    .order("created_at", { ascending: false });

  const list = users || [];

  const counts = {
    total: list.length,
    pending: list.filter((u) => u.account_status === "pending").length,
    active: list.filter((u) => u.account_status === "active").length,
    restricted: list.filter((u) => u.account_status === "restricted").length,
    suspended: list.filter((u) => u.account_status === "suspended").length,
  };

  const messages: Record<string, string> = {
    invalid_request: "The account request is invalid.",
    reason_required: "Please provide a reason for this action.",
    user_not_found: "The selected account could not be found.",
    owner_protected: "The platform owner account cannot be changed here.",
    update_failed: "The account could not be updated.",
  };

  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-9 text-[#242424]">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/platform"
          className="text-sm text-[#976d4b] hover:underline"
        >
          ← Platform dashboard
        </Link>

        <div className="mt-7">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#e76b24]">
            Platform administration
          </p>

          <h1 className="mt-2 font-serif text-4xl font-bold">
            Account management
          </h1>

          <p className="mt-2 text-sm text-gray-600">
            Review organisers and manage platform account access.
          </p>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {messages[error] || "Something went wrong."}
          </div>
        )}

        {updated && (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            Account access and role updated successfully.
          </div>
        )}

        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[
            ["Total accounts", counts.total],
            ["Pending", counts.pending],
            ["Active", counts.active],
            ["Restricted", counts.restricted],
            ["Suspended", counts.suspended],
          ].map(([label, value]) => (
            <div
              key={String(label)}
              className="rounded-2xl border border-black/5 bg-white p-5"
            >
              <p className="text-sm text-gray-500">{label}</p>
              <p className="mt-2 text-3xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-black/5 bg-white">
          <div className="border-b border-gray-100 p-5">
            <h2 className="text-xl font-bold">Platform accounts</h2>

            <p className="mt-1 text-sm text-gray-500">
              Assign attendee or organiser access, approve accounts, and manage account status.
            </p>
          </div>

          {usersError ? (
            <p className="p-6 text-sm text-red-600">
              Unable to load platform accounts.
            </p>
          ) : list.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No accounts found.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {list.map((account) => (
                <div key={account.id} className="p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row">
                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        {account.full_name || "Unnamed account"}
                      </h3>

                      <p className="mt-1 break-all text-xs text-gray-400">
                        {account.id}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        Role: {account.platform_role || "event_admin"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Joined:{" "}
                        {new Date(account.created_at).toLocaleDateString()}
                      </p>

                      {account.account_status_reason && (
                        <p className="mt-2 text-sm text-gray-500">
                          Previous reason: {account.account_status_reason}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 lg:min-w-72">
                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[account.account_status] ||
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {account.account_status}
                      </span>

                      {account.platform_role !== "platform_owner" && (
                        <form
                          action={updateAccountStatus}
                          className="space-y-2"
                        >
                          <input
                            type="hidden"
                            name="user_id"
                            value={account.id}
                          />

                          <label className="block text-xs font-semibold text-gray-600">Account role</label>
                          <select
                            name="platform_role"
                            defaultValue={account.platform_role === "event_admin" ? "event_admin" : "attendee"}
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                          >
                            <option value="attendee">Attendee</option>
                            <option value="event_admin">Organiser</option>
                          </select>

                          <label className="block text-xs font-semibold text-gray-600">Account status</label>
                          <select
                            name="status"
                            defaultValue={account.account_status}
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                          >
                            <option value="pending">Pending approval</option>
                            <option value="active">Approve / Activate</option>
                            <option value="restricted">Restrict account</option>
                            <option value="suspended">Suspend account</option>
                          </select>

                          <input
                            name="reason"
                            placeholder="Reason (required for restriction/suspension)"
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                          />

                          <button
                            type="submit"
                            className="w-full rounded-lg bg-[#242424] px-4 py-2.5 text-sm font-semibold text-white hover:bg-black"
                          >
                            Update account
                          </button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default async function PlatformUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; updated?: string }>;
}) {
  const query = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f7f6f4] p-8">
          Loading platform accounts...
        </div>
      }
    >
      <UsersContent error={query.error} updated={query.updated} />
    </Suspense>
  );
}
