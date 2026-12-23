
import { registerAttendee } from "./actions";

type RegistrationFormProps = {
  eventId: string;
  eventSlug: string;
  error?: string;
};

const errorMessages: Record<string, string> = {
  missing_fields: "Please complete all required fields.",
  invalid_event: "This event link is invalid.",
  invalid_email: "Please enter a valid email address.",
  invalid_claim_code: "The claim code is incorrect. Please check it and try again.",
  already_claimed: "This approved registration has already been used.",
  not_approved: "Your details were not found on the approved attendee list.",
  name_mismatch: "The name entered does not match the approved attendee record.",
  event_unavailable: "Registration for this event is currently unavailable.",
  registration_failed: "We could not complete your registration. Please try again.",
};

export default function RegistrationForm({
  eventId,
  eventSlug,
  error,
}: RegistrationFormProps) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-[#242424]">
          Register for this event
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Enter the details provided to the event organiser.
          Your claim code is required to verify your registration.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {errorMessages[error] || errorMessages.registration_failed}
        </div>
      )}

      <form action={registerAttendee} className="space-y-5">
        <input type="hidden" name="event_id" value={eventId} />
        <input type="hidden" name="event_slug" value={eventSlug} />

        <div>
          <label
            htmlFor="full_name"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Full name *
          </label>

          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            placeholder="Enter your approved full name"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-[#242424] outline-none transition focus:border-[#e76b24] focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Email address *
          </label>

          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="Enter your approved email address"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-[#242424] outline-none transition focus:border-[#e76b24] focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div>
          <label
            htmlFor="phone"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Phone number
          </label>

          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-[#242424] outline-none transition focus:border-[#e76b24] focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div>
          <label
            htmlFor="claim_code"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            Your one-time claim code *
          </label>

          <input
            id="claim_code"
            name="claim_code"
            type="text"
            required
            maxLength={16}
            minLength={16}
            autoComplete="off"
            spellCheck={false}
            placeholder="Enter your 16-character code"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 font-mono text-sm uppercase tracking-widest text-[#242424] outline-none transition focus:border-[#e76b24] focus:ring-2 focus:ring-orange-100"
          />

          <p className="mt-2 text-xs text-gray-500">
            Your claim code is private. Do not share it with anyone.
          </p>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-[#e76b24] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#cf5b1b] focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2"
        >
          Verify and get my ticket
        </button>
      </form>

      <p className="mt-5 text-center text-xs leading-5 text-gray-500">
        You do not need to create an account or password to register.
      </p>
    </section>
  );
}
