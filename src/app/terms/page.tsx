
import Link from "next/link";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-12 text-[#252525]">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-7 shadow-sm md:p-12">
        <Link href="/signup" className="font-bold text-[#d86625]">
          GEE8
        </Link>
        <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-[#d86625]">
          Legal information
        </p>
        <h1 className="mt-3 text-3xl font-bold">Terms and Conditions</h1>
        <p className="mt-3 text-sm text-gray-500">Draft version 1.0</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-gray-600">
          <p>
            These draft Terms describe the proposed rules for using GEE8, an
            event registration, ticketing and access-management platform.
            They must be reviewed and finalised before public commercial launch.
          </p>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">1. Using GEE8</h2>
            <p>
              Users must provide accurate information, keep their account
              credentials secure and use the platform lawfully. Users must not
              attempt to access accounts, events or information without
              permission.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">2. Event organisers</h2>
            <p>
              Organisers are responsible for the accuracy of their event
              information, registration requirements, attendee lists, event
              rules and the lawful use of information they upload.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">3. Tickets and admission</h2>
            <p>
              A ticket is subject to the conditions set by the relevant event
              organiser. A ticket or QR code may be checked for validity and
              recorded as used when the attendee is admitted.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">4. Prohibited use</h2>
            <p>
              Users must not misuse the service, interfere with its security,
              submit fraudulent information, or attempt to duplicate or
              manipulate ticket records.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">5. Changes and availability</h2>
            <p>
              Platform features may change as GEE8 develops. The final terms
              will explain service availability, suspension, liability,
              dispute resolution and other applicable conditions.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">6. Contact</h2>
            <p>
              Official contact details and the legal operating entity will be
              published here before the final terms take effect.
            </p>
          </section>

          <p className="rounded-xl bg-orange-50 p-4 text-orange-900">
            This is a working draft, not a final legal agreement. It does not
            establish a registered company or replace professional legal review.
          </p>
        </div>

        <Link href="/signup" className="mt-8 inline-block font-semibold text-[#d86625]">
          Return to registration
        </Link>
      </article>
    </main>
  );
}
