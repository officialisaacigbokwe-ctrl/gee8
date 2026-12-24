
import Link from "next/link";
import { siteContent } from "@/lib/site-content";
import {
  ArrowUpRight,
  Ticket,
  ScanLine,
  CalendarDays,
  MoveUpRight,
} from "lucide-react";

const icons = [CalendarDays, Ticket, ScanLine];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f6f4] text-[#242424]">

      {/* Navigation */}
      <header className="relative z-20 border-b border-black/[0.06]">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/" className="text-3xl font-bold tracking-tight">
            Gee<span className="text-[#e76b24]">8</span>
            <span className="ml-2 text-[9px] font-medium tracking-[0.25em] text-gray-400">
              EVENTS
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-sm font-medium md:flex">
            <Link href="/" className="transition hover:text-[#e76b24]">
              {siteContent.navigation.home}
            </Link>
            <Link href="/events" className="transition hover:text-[#e76b24]">
              {siteContent.navigation.events}
            </Link>
            <Link href="/about" className="transition hover:text-[#e76b24]">
              {siteContent.navigation.about}
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-3 py-2 text-sm font-semibold sm:block"
            >
              {siteContent.navigation.signIn}
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-[#e76b24] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c95419]"
            >
              {siteContent.navigation.getStarted}
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-48 -top-28 -z-10 h-[650px] w-[650px] rounded-full border border-[#e76b24]/15" />
        <div className="pointer-events-none absolute -right-28 -top-12 -z-10 h-[450px] w-[450px] rounded-full border border-[#e76b24]/15" />
        <div className="pointer-events-none absolute right-0 top-20 -z-10 h-[300px] w-[300px] rounded-full border border-[#e76b24]/15" />

        <div className="mx-auto grid min-h-[640px] max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-10 lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-3">
              <span className="h-[2px] w-9 bg-[#e76b24]" />
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#c95419]">
                {siteContent.hero.eyebrow}
              </span>
            </div>

            <h1 className="font-display text-5xl leading-[1.12] tracking-tight sm:text-6xl lg:text-[76px]">
              {siteContent.hero.heading}
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-gray-600">
              {siteContent.hero.description}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-4 rounded-xl bg-[#e76b24] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#c95419]"
              >
                {siteContent.hero.primaryButton}
                <ArrowUpRight size={18} />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-4 text-sm font-semibold text-[#242424] transition hover:text-[#e76b24]"
              >
                {siteContent.hero.secondaryButton}
                <MoveUpRight size={17} />
              </Link>
            </div>
          </div>

          {/* Brand illustration */}
          <div className="relative mx-auto flex aspect-square w-full max-w-[470px] items-center justify-center">
            <div className="absolute inset-5 rounded-full border border-[#e76b24]/20" />
            <div className="absolute inset-14 rounded-full border border-[#e76b24]/20" />
            <div className="absolute inset-24 rounded-full border border-[#e76b24]/20" />

            <div className="relative flex h-64 w-64 items-center justify-center rounded-[48px] bg-[#252525] shadow-2xl shadow-black/15 sm:h-72 sm:w-72">
              <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-[#e76b24]" />
              <div className="relative text-center">
                <div className="text-7xl font-bold tracking-tighter text-white">
                  GEE<span className="text-[#f28a4b]">8</span>
                </div>
                <div className="mt-3 text-[10px] font-medium uppercase tracking-[0.4em] text-gray-400">
                  Events
                </div>
              </div>
            </div>

            <div className="absolute -bottom-1 left-2 rounded-xl border border-black/5 bg-white px-5 py-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#e76b24]">
                  <Ticket size={20} />
                </div>
                <div>
                  <p className="text-xs font-semibold">Digital tickets</p>
                  <p className="text-[10px] text-gray-400">Ready for entry</p>
                </div>
              </div>
            </div>

            <div className="absolute -right-1 top-12 rounded-xl border border-black/5 bg-white px-4 py-3 shadow-lg">
              <ScanLine className="text-[#e76b24]" size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-black/[0.06] bg-white py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#d86625]">
                THE PLATFORM
              </p>
              <h2 className="font-display mt-3 text-4xl">
                Everything in one place.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-gray-500">
              The tools needed to organise events and manage entry.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {siteContent.features.map((feature, index) => {
              const Icon = icons[index];

              return (
                <div
                  key={feature.number}
                  className="group rounded-2xl border border-black/[0.07] p-7 transition hover:-translate-y-1 hover:border-[#e76b24]/40 hover:shadow-lg"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-widest text-[#e76b24]">
                      {feature.number}
                    </span>
                    <Icon
                      size={23}
                      className="text-gray-400 transition group-hover:text-[#e76b24]"
                    />
                  </div>

                  <h3 className="mt-12 text-xl font-semibold">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#242424] px-6 py-9 text-white lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="text-2xl font-bold">
              GEE<span className="text-[#e76b24]">8</span>
            </div>
            <p className="mt-2 text-xs text-gray-400">
              {siteContent.footer.description}
            </p>
          </div>


<div className="flex flex-wrap items-center gap-5 text-xs text-gray-400">
  <Link href="/privacy" className="transition hover:text-white">
    Privacy Policy
  </Link>
  <Link href="/terms" className="transition hover:text-white">
    Terms and Conditions
  </Link>
  <Link href="/events" className="transition hover:text-white">
    Explore Events
  </Link>
</div>


          <p className="text-xs text-gray-400">
            © 2026 Gee8. All rights reserved. 
          </p>
        </div>
      </footer>
    </main>
  );
}
