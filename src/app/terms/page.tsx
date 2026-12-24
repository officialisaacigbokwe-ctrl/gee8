
import Link from "next/link";

const sections = [
  {
    title: "1. About Gee8",
    text: "Gee8 is an event discovery, registration, ticketing and access-management platform. It provides tools for event organisers to publish events, manage approved attendee registrations and verify tickets.",
  },
  {
    title: "2. Acceptance of these terms",
    text: "By accessing or using Gee8, you agree to these Terms and Conditions and our Privacy Policy. If you do not agree, you should not use the platform.",
  },
  {
    title: "3. Event organisers",
    text: "Organisers are responsible for the accuracy of event descriptions, dates, venues, registration requirements and admission rules. They must have permission and an appropriate lawful basis before uploading attendee information. Organisers must keep their account credentials secure and only grant access to authorised staff.",
  },
  {
    title: "4. Attendee registration",
    text: "Some events use an approved-attendee registration process. An organiser may upload the details of eligible attendees and issue individual claim codes. Attendees must submit accurate details and the correct claim code. Registration may be rejected if the information does not match the approved record or the code has already been used.",
  },
  {
    title: "5. Tickets and admission",
    text: "A ticket or QR code confirms a registration record; it does not override an event organiser's published admission conditions. Tickets may be checked electronically or manually. A ticket that has been cancelled, invalidated or previously checked in may be refused at entry.",
  },
  {
    title: "6. Event payments and refunds",
    text: "For the current Gee8 registration workflow, Gee8 does not process attendee payments through an integrated platform checkout. Any payment for an event is arranged separately between the attendee and the event organiser. Questions about event charges, refunds, postponements or cancellations should be directed to the organiser.",
  },
  {
    title: "7. Acceptable use",
    text: "You must not submit false information, impersonate another person, share or misuse private claim codes, duplicate or manipulate tickets, attempt unauthorised access, interfere with platform security, or use Gee8 for unlawful or fraudulent activity.",
  },
  {
    title: "8. Suspension and access restrictions",
    text: "Gee8 may restrict or suspend access where reasonably necessary to protect users, organisers, events, platform security or legal compliance. Organisers may also refuse admission in accordance with their event rules and applicable law.",
  },
  {
    title: "9. Platform availability",
    text: "We aim to keep Gee8 available and reliable, but uninterrupted access cannot be guaranteed. Features may be updated, suspended or discontinued for maintenance, security, technical or operational reasons.",
  },
  {
    title: "10. Responsibility for events",
    text: "The relevant organiser is responsible for planning and delivering their event, providing accurate information, managing admission and communicating event changes. Gee8 provides technology and does not itself guarantee the quality, safety, delivery or suitability of an event.",
  },
  {
    title: "11. Limitation of responsibility",
    text: "To the extent permitted by applicable law, Gee8 is not responsible for losses arising from inaccurate information supplied by organisers, an organiser's event cancellation or changes, attendee failure to meet admission requirements, or interruptions beyond our reasonable control. Nothing in these Terms excludes liability that cannot lawfully be excluded.",
  },
  {
    title: "12. Privacy",
    text: "Your use of Gee8 is also governed by our Privacy Policy, which explains how personal information is handled.",
  },
  {
    title: "13. Changes to these terms",
    text: "We may update these Terms as the platform develops. Updated terms will be published on this page with a revised date. Continued use after an update takes effect constitutes acceptance where permitted by law.",
  },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f4] px-5 py-12 text-[#252525]">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-7 shadow-sm md:p-12">
        <Link href="/" className="text-xl font-bold">
          Gee<span className="text-[#e76b24]">8</span>
        </Link>

        <p className="mt-8 text-sm font-semibold uppercase tracking-widest text-[#d86625]">
          Legal information
        </p>
        <h1 className="mt-3 text-3xl font-bold">Terms and Conditions</h1>
        <p className="mt-3 text-sm text-gray-500">
          Last updated: 24 December 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-7 text-gray-600">
          <p>
            These Terms govern access to and use of Gee8. Please read them
            carefully before using the platform.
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
              14. Governing law and contact
            </h2>
            <p>
              These Terms are subject to applicable laws of the Federal
              Republic of Nigeria. For questions about these Terms or use of
              Gee8, contact the Gee8 platform team through the official
              contact channel provided by the platform operator.
            </p>
          </section>

          <p className="rounded-xl bg-orange-50 p-4 text-orange-900">
            These Terms should be reviewed by a qualified legal professional
            and updated with the platform operator&apos;s correct legal
            identity and contact details.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap gap-5 border-t border-gray-100 pt-6 text-sm font-semibold">
          <Link href="/" className="text-[#d86625]">Home</Link>
          <Link href="/privacy" className="text-[#d86625]">Privacy Policy</Link>
          <Link href="/events" className="text-[#d86625]">Explore events</Link>
        </div>
      </article>
    </main>
  );
}
