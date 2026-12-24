
import Link from "next/link";

const sections = [
  {
    title: "1. Information we collect",
    text: "Gee8 may collect names, email addresses, phone numbers, account details for organisers, event information, approved attendee lists, ticket references and check-in records. Attendee information may be submitted by an event organiser or directly by an attendee during registration.",
  },
  {
    title: "2. How we use information",
    text: "We use information to operate the platform, publish events, verify attendee eligibility, issue tickets and QR codes, manage event access, prevent duplicate registrations, provide support, maintain security and comply with applicable legal obligations.",
  },
  {
    title: "3. Attendee verification and tickets",
    text: "For events using approved-attendee registration, organisers may upload a list of eligible attendees. Gee8 uses the submitted details and the assigned claim code to verify a registration. A successful registration produces a ticket reference and QR code. Ticket and check-in records may be retained to prevent misuse and duplicate entry.",
  },
  {
    title: "4. Event organisers and information sharing",
    text: "Information necessary to manage an event may be made available to its authorised organisers and event staff. Organisers are responsible for ensuring that they have a lawful basis to provide attendee information to Gee8 and that their event registration practices are properly communicated to attendees.",
  },
  {
    title: "5. Service providers",
    text: "Gee8 may use third-party infrastructure providers for hosting, database storage, authentication, security and related technical services. Such providers may process information only as necessary to provide their services, subject to applicable contractual and legal safeguards.",
  },
  {
    title: "6. Payments",
    text: "The current Gee8 registration workflow does not collect attendee payments through a Gee8 payment checkout. An organiser may separately manage event payments and provide Gee8 with an approved attendee list for registration verification. Payment arrangements are between the attendee and the relevant organiser.",
  },
  {
    title: "7. Data retention and security",
    text: "We retain information for as long as reasonably necessary to operate events, maintain ticket and attendance records, resolve disputes, protect the platform and meet legal obligations. We apply appropriate technical and organisational safeguards, although no internet-based service can guarantee absolute security.",
  },
  {
    title: "8. Your privacy rights",
    text: "Subject to applicable law, you may request access to personal information, correction of inaccurate information, deletion where appropriate, restriction or objection to certain processing, or information about how your data is used. Some records may need to be retained for legitimate operational or legal reasons.",
  },
  {
    title: "9. Children and young attendees",
    text: "Where an event involves children or young attendees, the event organiser is responsible for communicating appropriate registration requirements and obtaining any consent required by applicable law. Gee8 should only receive information that is necessary for the event.",
  },
  {
    title: "10. Changes to this policy",
    text: "We may update this Privacy Policy as Gee8 develops or as legal requirements change. The updated version will be published on this page with a revised date.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-12 text-[#252525]">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-7 shadow-sm md:p-12">
        <Link href="/" className="text-xl font-bold">
          Gee<span className="text-[#e76b24]">8</span>
        </Link>

        <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-[#d86625]">
          Legal information
        </p>
        <h1 className="mt-3 text-3xl font-bold">Privacy Policy</h1>
        <p className="mt-3 text-sm text-gray-500">
          Last updated: 24 December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-gray-600">
          <p>
            This Privacy Policy explains how Gee8 collects, uses, stores and
            shares personal information when people use our event discovery,
            registration, ticketing and event access services.
          </p>

          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-lg font-bold text-gray-900">
                {section.title}
              </h2>
              <p>{section.text}</p>
            </section>
          ))}

          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">
              11. Contact and complaints
            </h2>
            <p>
              For privacy questions, access requests, corrections or complaints,
              contact the Gee8 platform team through the official contact
              channel provided by the platform operator. You may also contact
              the relevant event organiser about information they supplied
              or use for their event.
            </p>
          </section>

          <p className="rounded-xl bg-orange-50 p-4 text-orange-900">
            This policy should be reviewed against Gee8&apos;s actual data
            handling arrangements and applicable Nigerian data protection
            requirements before being treated as legally approved.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-5 border-t border-gray-100 pt-6 text-sm font-semibold">
          <Link href="/" className="text-[#d86625]">Home</Link>
          <Link href="/terms" className="text-[#d86625]">Terms and Conditions</Link>
          <Link href="/events" className="text-[#d86625]">Explore events</Link>
        </div>
      </article>
    </main>
  );
}
