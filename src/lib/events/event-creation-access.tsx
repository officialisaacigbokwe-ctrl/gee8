import { Clock3 } from "lucide-react";

export type EventCreationProfile = {
  platform_role: string | null;
  account_status: string | null;
};

const PLATFORM_STAFF_ROLES = [
  "platform_owner",
  "platform_admin",
  "developer",
  "support",
  "analyst",
];

export function canCreateEvents(profile: EventCreationProfile | null | undefined) {
  return (
    profile?.account_status === "active" &&
    (profile.platform_role === "event_admin" ||
      PLATFORM_STAFF_ROLES.includes(profile.platform_role ?? ""))
  );
}

export function EventCreationAccessNotice({
  profile,
}: {
  profile: EventCreationProfile | null | undefined;
}) {
  if (canCreateEvents(profile)) return null;

  if (profile?.account_status === "pending") {
    return (
      <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-orange-50 p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Clock3 aria-hidden="true" size={21} />
          </div>
          <div>
            <h2 className="font-bold text-amber-950">
              Your organiser account is under review
            </h2>
            <p className="mt-1 text-sm leading-6 text-amber-900/80">
              Event creation will unlock after the Gee8 team approves your account. You can still review your workspace while you wait.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (
    profile?.account_status === "suspended" ||
    profile?.account_status === "restricted"
  ) {
    return (
      <section className="rounded-2xl border border-red-200 bg-red-50 p-5 sm:p-6">
        <h2 className="font-bold text-red-900">
          Event creation is currently unavailable
        </h2>
        <p className="mt-1 text-sm leading-6 text-red-800">
          This account cannot currently create events. Contact Gee8 support if you need help.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 sm:p-6">
      <h2 className="font-bold text-gray-900">Event creation is unavailable</h2>
      <p className="mt-1 text-sm leading-6 text-gray-600">
        An active event administrator or authorised platform staff account is required to create events.
      </p>
    </section>
  );
}

