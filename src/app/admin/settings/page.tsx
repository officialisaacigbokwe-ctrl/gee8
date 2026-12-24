
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { updateProfile, updatePassword } from "./actions";
import {
  ArrowLeft,
  CheckCircle2,
  UserRound,
  LockKeyhole,
} from "lucide-react";

async function SettingsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await io();

  const params = await searchParams;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, created_at")
    .eq("id", user.id)
    .single();

  const error = typeof params.error === "string" ? params.error : "";
  const saved = params.saved === "1";
  const passwordUpdated = params.password_updated === "1";

  return (
    <main className="min-h-screen bg-[#f5f5f4] text-[#202020]">
      <header className="border-b border-black/10 bg-white px-6 py-5 md:px-10">
        <Link href="/admin" className="text-2xl font-bold">Gee8</Link>
      </header>

      <div className="mx-auto max-w-3xl px-5 py-10">
        <Link href="/admin"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black">
          <ArrowLeft size={16} /> Back to dashboard
        </Link>

        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#d86625]">
            Account
          </p>
          <h1 className="mt-2 text-3xl font-bold">Profile settings</h1>
          <p className="mt-2 text-gray-500">
            Manage your personal account information and password.
          </p>
        </div>

        {saved && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={18} /> Profile updated successfully.
          </div>
        )}

        {passwordUpdated && (
          <div className="mt-6 flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={18} /> Password updated successfully.
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error === "invalid_name"
              ? "Enter a name between 2 and 100 characters."
              : error === "password_invalid"
                ? "Passwords must match and contain at least 8 characters."
                : error === "password_failed"
                  ? "We couldn't update your password. Please try again."
                  : "We couldn't save your changes. Please try again."}
          </div>
        )}

        <section className="mt-8 rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <UserRound className="text-[#e76b24]" />
            <div>
              <h2 className="font-bold">Personal information</h2>
              <p className="text-sm text-gray-500">Your account details.</p>
            </div>
          </div>

          <form action={updateProfile} className="space-y-5">
            <label className="block text-sm font-medium">
              Full name
              <input
                name="full_name"
                required
                minLength={2}
                maxLength={100}
                defaultValue={profile?.full_name || ""}
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
              />
            </label>

            <label className="block text-sm font-medium">
              Email address
              <input
                value={user.email || ""}
                readOnly
                className="mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-500"
              />
              <span className="mt-1 block text-xs font-normal text-gray-500">
                Email address is managed by your sign-in provider.
              </span>
            </label>

            <button className="rounded-xl bg-[#e76b24] px-5 py-3 font-semibold text-white hover:bg-[#cf5818]">
              Save profile
            </button>
          </form>
        </section>

        <section className="mt-6 rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center gap-3">
            <LockKeyhole className="text-[#e76b24]" />
            <div>
              <h2 className="font-bold">Change password</h2>
              <p className="text-sm text-gray-500">
                Choose a password with at least 8 characters.
              </p>
            </div>
          </div>

          <form action={updatePassword} className="space-y-5">
            <label className="block text-sm font-medium">
              New password
              <input
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
              />
            </label>

            <label className="block text-sm font-medium">
              Confirm new password
              <input
                type="password"
                name="confirm_password"
                required
                minLength={8}
                autoComplete="new-password"
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#e76b24]"
              />
            </label>

            <button className="rounded-xl border border-gray-300 px-5 py-3 font-semibold hover:bg-gray-50">
              Update password
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

export default function AdminSettingsPage(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading settings...</div>}>
      <SettingsContent {...props} />
    </Suspense>
  );
}
