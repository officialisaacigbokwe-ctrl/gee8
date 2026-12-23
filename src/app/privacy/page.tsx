
import Link from "next/link";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-12 text-[#252525]">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-7 shadow-sm md:p-12">
        <Link href="/signup" className="font-bold text-[#d86625]">
          GEE8
        </Link>
        <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-[#d86625]">
          Legal information
        </p>
        <h1 className="mt-3 text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-3 text-sm text-gray-500">Draft version 1.0</p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-gray-600">
          <p>
            This draft explains the intended approach to personal information
            handled through GEE8. It must be reviewed and completed before
            public launch.
          </p>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">1. Information collected</h2>
            <p>
              Depending on how the service is used, information may include
              account names, email addresses, event details, attendee
              registration information, ticket records and check-in records.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">2. How information is used</h2>
            <p>
              Information may be used to operate accounts, manage events,
              issue and verify tickets, record event attendance, provide
              support and maintain platform security.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">3. Event organisers</h2>
            <p>
              Organisers may provide attendee information to GEE8 to operate
              their events. The final policy will explain the respective
              responsibilities of GEE8 and organisers and how attendees can
              exercise their privacy rights.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">4. Security and retention</h2>
            <p>
              GEE8 is intended to use access controls and appropriate security
              measures to protect information. The final policy will specify
              retention periods, deletion procedures and applicable safeguards.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">5. Third-party services</h2>
            <p>
              GEE8 may rely on service providers for hosting, authentication,
              database storage and email delivery. The final policy will
              identify relevant providers and explain applicable data sharing.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">6. Privacy enquiries</h2>
            <p>
              Official privacy contact details will be published here before
              the final policy takes effect.
            </p>
          </section>

          <p className="rounded-xl bg-orange-50 p-4 text-orange-900">
            This is a working draft, not a final privacy notice. It must be
            completed to reflect actual data practices and applicable law,
            including relevant Nigerian data-protection requirements.
          </p>
        </div>

        <Link href="/signup" className="mt-8 inline-block font-semibold text-[#d86625]">
          Return to registration
        </Link>
      </article>
    </main>
  );
}
