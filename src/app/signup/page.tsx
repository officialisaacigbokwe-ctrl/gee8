
import { signUp } from "@/app/auth/actions";
import Link from "next/link";
import { Suspense } from "react";

async function SignupContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen flex bg-[#C85A24]">
      <section className="hidden lg:flex lg:w-1/2 flex-col justify-between p-16 text-white">
        <Link href="/" className="text-4xl font-bold">
          Gee8<span className="text-black">.</span>
        </Link>

        <div>
          <p className="uppercase tracking-[0.25em] text-sm text-orange-100">
            Event management, reimagined
          </p>
          <h1 className="mt-5 text-6xl font-bold leading-tight">
            Your events.
            <br />
            Your experience.
          </h1>
          <p className="mt-6 max-w-md text-lg text-orange-100">
            Create events, issue digital tickets and manage attendance
            from one place.
          </p>
        </div>

        <p className="text-sm text-orange-100">
          Create. Connect. Celebrate.
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center p-5">
        <div className="w-full max-w-md rounded-3xl bg-white p-7 sm:p-10 shadow-2xl">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="text-3xl font-bold text-[#202020]">
              Gee8<span className="text-[#C85A24]">.</span>
            </Link>
          </div>

          <p className="text-sm font-semibold tracking-widest text-[#C85A24]">
            GET STARTED
          </p>

          <h2 className="mt-2 text-3xl font-bold text-[#202020]">
            Create your account.
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Join Gee8 and start managing your events.
          </p>

          {params.error && (
            <div className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {params.error === "legal_required"
                ? "You must accept both policies to continue."
                : params.error === "invalid"
                  ? "Please check your details. Passwords must be at least 8 characters."
                  : "Registration failed. Please try again."}
            </div>
          )}

          <form action={signUp} className="mt-7 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Full name
              </label>
              <input
                name="fullName"
                required
                autoComplete="name"
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#C85A24] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Email address
              </label>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#C85A24] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Password
              </label>
              <input
                name="password"
                type="password"
                minLength={8}
                required
                autoComplete="new-password"
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder:text-gray-500 outline-none focus:border-[#C85A24] focus:ring-2 focus:ring-orange-100"
              />
            </div>

            <div className="space-y-3 rounded-xl bg-gray-50 p-4">
              <label className="flex items-start gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="terms"
                  required
                  className="mt-1 accent-[#C85A24]"
                />
                <span>
                  I agree to the{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="font-semibold text-[#C85A24] underline"
                  >
                    Terms and Conditions
                  </Link>.
                </span>
              </label>

              <label className="flex items-start gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  name="privacy"
                  required
                  className="mt-1 accent-[#C85A24]"
                />
                <span>
                  I have read and accept the{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="font-semibold text-[#C85A24] underline"
                  >
                    Privacy Policy
                  </Link>.
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#C85A24] py-3.5 font-semibold text-white transition hover:bg-[#A94719]"
            >
              Create account
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#C85A24]">
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#C85A24]">
          <div className="rounded-2xl bg-white px-8 py-6 text-gray-700">
            Loading registration...
          </div>
        </main>
      }
    >
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}
