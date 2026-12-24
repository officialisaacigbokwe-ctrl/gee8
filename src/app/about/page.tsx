
import Link from "next/link";
import {
  CalendarDays,
  Ticket,
  ShieldCheck,
  Users,
  ArrowUpRight,
} from "lucide-react";

const values = [
  {
    icon: CalendarDays,
    title: "Better event organisation",
    description:
      "Tools that help organisers create events, manage registrations and coordinate their attendees.",
  },
  {
    icon: Ticket,
    title: "Simpler ticketing",
    description:
      "Digital tickets with individual identifiers and QR codes, making event access easier to manage.",
  },
  {
    icon: ShieldCheck,
    title: "Reliable access management",
    description:
      "Ticket verification and check-in tools designed to help organisers manage event entry.",
  },
  {
    icon: Users,
    title: "Experiences for everyone",
    description:
      "A platform where people can discover events and organisers can connect with their audiences.",
  },
];

export const metadata = {
  title: "About Gee8",
  description: "Learn about Gee8 and our event management platform.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f7f6f4] text-[#242424]">
      <header className="border-b border-black/5 bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="text-2xl font-bold">
            Gee<span className="text-[#e76b24]">8</span>
          </Link>
          <div className="flex gap-6 text-sm font-medium">
            <Link href="/" className="hover:text-[#e76b24]">Home</Link>
            <Link href="/events" className="hover:text-[#e76b24]">Events</Link>
            <Link href="/about" className="text-[#e76b24]">About</Link>
          </div>
        </nav>
      </header>

      <section className="bg-[#242424] px-6 py-24 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-400">
            About Gee8
          </p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl leading-tight sm:text-7xl">
            Events should be easier to organise and experience.
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-gray-300">
            Gee8 is an event management and ticketing platform built to
            connect event discovery, attendee registration, digital tickets
            and event access management in one place.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#e76b24]">
            What we do
          </p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            One platform. Multiple possibilities.
          </h2>
          <p className="mt-5 leading-8 text-gray-600">
            From discovering an event to checking in at the entrance, Gee8
            brings essential event processes together. We want organisers
            to spend less time managing administrative tasks and more time
            creating meaningful experiences.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {values.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-black/5 bg-white p-7"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-[#e76b24]">
                  <Icon size={23} />
                </div>
                <h3 className="mt-6 text-xl font-bold">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[#e76b24] px-6 py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-7 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-3xl font-bold">Ready to get started?</h2>
            <p className="mt-3 text-sm text-orange-50">
              Discover events or start managing your own.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-3 self-start rounded-xl bg-white px-6 py-4 font-semibold text-[#242424]"
          >
            Explore events <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      <footer className="bg-[#242424] px-6 py-8 text-center text-sm text-gray-400">
        © 2026 Gee8. All rights reserved.
      </footer>
    </main>
  );
}
