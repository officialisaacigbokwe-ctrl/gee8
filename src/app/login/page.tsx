
import Link from "next/link";
import { signIn } from "@/app/auth/actions";

export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#d95f20] px-5 py-12">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[550px] w-[550px] rounded-full border border-white/20" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-64 w-64 rounded-full border border-white/20" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <section className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#242424] p-8 text-white md:min-h-[600px] md:p-12">
          <div className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full border border-orange-400/30" />
          <div className="pointer-events-none absolute -right-12 top-36 h-52 w-52 rounded-full border border-orange-400/30" />

          <Link href="/" className="relative text-3xl font-bold tracking-tight">
            GEE<span className="text-orange-400">8</span>
          </Link>

          <div className="relative my-12">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-orange-400">
              Event registration. Simplified.
            </p>
            <h1 className="font-serif text-4xl leading-tight md:text-5xl">
              Every event.
              <br />
              Every ticket.
              <br />
              <span className="text-orange-400">One platform.</span>
            </h1>
            <p className="mt-6 max-w-sm text-sm leading-7 text-gray-300">
              Your events, registrations and attendee access, organised in one
              place.
            </p>
          </div>

          <p className="relative text-xs text-gray-400">
            Gee8 · Event management and ticketing
          </p>
        </section>

        <section className="flex items-center px-7 py-12 md:px-12">
          <div className="w-full">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#d86625]">
              Welcome back
            </p>
            <h2 className="text-3xl font-bold text-[#222222]">
              Sign in to Gee8
            </h2>
            <p className="mt-3 text-sm leading-6 text-gray-500">
              Access your dashboard and manage your events.
            </p>

            {params.error && (
              <p className="mt-6 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                Your email or password is incorrect. Please try again.
              </p>
            )}

            {params.message === "check_email" && (
              <p className="mt-6 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                Account created. Check your email to verify your account before signing in.
              </p>
            )}

            <form action={signIn} className="mt-8 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#333333]">
                  Email address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3.5 text-sm text-[#222222] outline-none placeholder:text-gray-400 focus:border-[#e76b24] focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#333333]">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3.5 text-sm text-[#222222] outline-none placeholder:text-gray-400 focus:border-[#e76b24] focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-[#e76b24] px-5 py-3.5 font-semibold text-white transition hover:bg-[#cf5818]"
              >
                Sign in
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-gray-600">
              New to Gee8?{" "}
              <Link
                href="/signup"
                className="font-semibold text-[#d86625] hover:underline"
              >
                Create an account
              </Link>
            </p>

            <p className="mt-8 text-center text-xs text-gray-400">
              By using Gee8, you agree to our{" "}
              <Link href="/terms" className="underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline">
                Privacy Policy
              </Link>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
