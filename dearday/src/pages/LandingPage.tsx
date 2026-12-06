
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Heart,
  Menu,
  PenLine,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: PenLine,
    number: "01",
    title: "A space for your thoughts",
    description:
      "Write freely in a calm, distraction-free editor designed to make reflection feel natural.",
  },
  {
    icon: CalendarDays,
    number: "02",
    title: "Every day, remembered",
    description:
      "Explore your memories through a beautiful calendar and revisit the moments that matter.",
  },
  {
    icon: Heart,
    number: "03",
    title: "Understand how you feel",
    description:
      "Record your moods, recognise patterns and become more aware of your emotional journey.",
  },
  {
    icon: ShieldCheck,
    number: "04",
    title: "Your thoughts stay yours",
    description:
      "A private space built around individual accounts and personal journal experiences.",
  },
];

function Brand() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2.5"
      aria-label="DearDay home"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-neutral-950 text-lg font-semibold text-white">
        d.
      </span>
      <span className="text-xl font-semibold tracking-tight">DearDay</span>
    </Link>
  );
}

function JournalPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[490px]">
      <div className="absolute -left-8 top-16 h-40 w-40 rounded-full bg-stone-100 blur-3xl" />
      <div className="absolute -right-8 bottom-12 h-48 w-48 rounded-full bg-neutral-100 blur-3xl" />

      <div className="relative rotate-[1deg] rounded-[22px] border border-neutral-200 bg-white p-5 shadow-[0_30px_90px_rgba(0,0,0,0.08)] sm:p-7">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-5">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[2px] text-neutral-400">
              My journal
            </span>
            <p className="mt-1 text-sm font-semibold">A quiet moment</p>
          </div>
          <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] text-neutral-500">
            Private entry
          </span>
        </div>

        <div className="py-7">
          <p className="text-xs text-neutral-400">
            MONDAY · 09:42 AM
          </p>

          <h3 className="mt-4 text-2xl font-medium tracking-tight text-neutral-900">
            Learning to slow down.
          </h3>

          <p className="mt-5 text-sm leading-7 text-neutral-500">
            Today, I decided to take things one step at a time. Not every
            moment needs to be productive. Sometimes, simply being present
            is enough.
          </p>

          <p className="mt-4 text-sm leading-7 text-neutral-500">
            I want to remember that feeling of peace and carry it into
            tomorrow.
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-100 pt-5">
          <span className="text-xs text-neutral-400">
            How are you feeling?
          </span>
          <span className="rounded-full bg-[#f5f3ef] px-3 py-2 text-xs text-neutral-600">
            ☀️ Peaceful
          </span>
        </div>
      </div>

      <div className="absolute -bottom-7 -left-5 flex items-center gap-3 rounded-2xl border border-neutral-100 bg-white px-4 py-3 shadow-xl sm:-left-12">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f4f2ed]">
          <Sparkles size={17} />
        </span>
        <div>
          <p className="text-xs font-semibold">Your little moments</p>
          <p className="mt-1 text-[10px] text-neutral-400">
            Worth remembering.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen overflow-hidden bg-white text-neutral-900">
      {/* Navigation */}
      <header className="relative z-20 border-b border-neutral-100 bg-white">
        <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-6 lg:px-10">
          <Brand />

          <div className="hidden items-center gap-9 md:flex">
            <a
              href="#features"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Features
            </a>
            <a
              href="#experience"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              Experience
            </a>
            <a
              href="#about"
              className="text-sm text-neutral-500 transition hover:text-black"
            >
              About
            </a>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <Link
              to="/login"
              className="text-sm font-medium text-neutral-600 hover:text-black"
            >
              Sign in
            </Link>

            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-700"
            >
              Get started <ArrowUpRight size={15} />
            </Link>
          </div>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-lg border border-neutral-200 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="absolute left-0 right-0 top-full border-b border-neutral-200 bg-white p-6 shadow-lg md:hidden">
            {[
              ["Features", "#features"],
              ["Experience", "#experience"],
              ["About", "#about"],
            ].map(([label, href]) => (
              <a
                key={label}
                href={href}
                onClick={closeMenu}
                className="block border-b border-neutral-100 py-4 text-sm font-medium"
              >
                {label}
              </a>
            ))}

            <Link
              to="/login"
              onClick={closeMenu}
              className="block py-4 text-sm font-medium"
            >
              Sign in
            </Link>

            <Link
              to="/signup"
              onClick={closeMenu}
              className="mt-2 block rounded-lg bg-neutral-950 px-5 py-3 text-center text-sm font-medium text-white"
            >
              Get started
            </Link>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pb-28 pt-20 sm:pt-28 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:pb-36 lg:pt-32">
        <div className="relative z-10">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-neutral-200 px-3.5 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-900" />
            <span className="text-[10px] font-semibold uppercase tracking-[1.7px] text-neutral-500">
              Your personal reflection space
            </span>
          </div>

          <h1 className="max-w-[650px] text-[48px] font-medium leading-[1.08] tracking-[-2.8px] sm:text-6xl lg:text-[70px]">
            Make space for
            <br />
            <span className="text-neutral-400">what matters.</span>
          </h1>

          <p className="mt-7 max-w-[440px] text-base leading-8 text-neutral-500">
            Life moves quickly. DearDay gives you a thoughtful space to
            pause, put your feelings into words and keep the moments
            worth remembering.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              to="/signup"
              className="inline-flex items-center gap-3 rounded-lg bg-neutral-950 px-6 py-4 text-sm font-medium text-white transition hover:bg-neutral-700"
            >
              Get started <ArrowRight size={16} />
            </Link>

            <a
              href="#experience"
              className="inline-flex items-center gap-2 px-3 py-4 text-sm font-medium text-neutral-600 transition hover:text-black"
            >
              See the experience <ArrowRight size={16} />
            </a>
          </div>

          <div className="mt-12 flex items-center gap-3 text-xs text-neutral-400">
            <ShieldCheck size={16} />
            <span>
              A personal space designed around your privacy.
            </span>
          </div>
        </div>

        <div className="relative px-5 py-8 sm:px-12 lg:px-0">
          <JournalPreview />
        </div>
      </section>

      {/* Experience */}
      <section
        id="experience"
        className="border-y border-neutral-100 bg-[#faf9f7]"
      >
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 sm:grid-cols-3 lg:px-10">
          <div>
            <BookOpen className="mb-5 text-neutral-500" size={22} />
            <h2 className="text-lg font-medium tracking-tight">
              Write freely.
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-500">
              A space where your thoughts can take their time.
            </p>
          </div>

          <div>
            <CalendarDays className="mb-5 text-neutral-500" size={22} />
            <h2 className="text-lg font-medium tracking-tight">
              Remember more.
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Bring your meaningful moments together.
            </p>
          </div>

          <div>
            <Heart className="mb-5 text-neutral-500" size={22} />
            <h2 className="text-lg font-medium tracking-tight">
              Understand yourself.
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-500">
              Make room for reflection and self-awareness.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32"
      >
        <div className="max-w-xl">
          <span className="text-[10px] font-semibold uppercase tracking-[2px] text-neutral-400">
            Thoughtfully designed
          </span>

          <h2 className="mt-5 text-4xl font-medium leading-tight tracking-[-1.8px] sm:text-5xl">
            Everything you need.
            <br />
            Nothing you don't.
          </h2>

          <p className="mt-5 text-sm leading-7 text-neutral-500">
            The little things that make reflecting, writing and remembering
            feel effortless.
          </p>
        </div>

        <div className="mt-16 grid gap-x-14 gap-y-14 sm:grid-cols-2">
          {features.map(({ icon: Icon, number, title, description }) => (
            <article
              key={number}
              className="border-t border-neutral-200 pt-7"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-neutral-400">
                  {number}
                </span>
                <Icon
                  size={21}
                  strokeWidth={1.5}
                  className="text-neutral-500"
                />
              </div>

              <h3 className="mt-7 text-xl font-medium tracking-tight">
                {title}
              </h3>

              <p className="mt-3 max-w-md text-sm leading-7 text-neutral-500">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* About / Call to action */}
      <section
        id="about"
        className="bg-[#f5f4f1] px-6 py-24 text-center sm:py-28"
      >
        <div className="mx-auto max-w-2xl">
          <Sparkles className="mx-auto mb-7 text-neutral-500" size={24} />

          <h2 className="text-4xl font-medium leading-tight tracking-[-1.8px] sm:text-5xl">
            Your story deserves
            <br />
            a little space.
          </h2>

          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-neutral-500">
            Start with one thought. One moment. One page. Let DearDay
            become a space you return to.
          </p>

          <Link
            to="/signup"
            className="mt-9 inline-flex items-center gap-3 rounded-lg bg-neutral-950 px-6 py-4 text-sm font-medium text-white transition hover:bg-neutral-700"
          >
            Create your space <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-9 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <Brand />

          <p className="text-xs text-neutral-400">
            A little more present. A little more you.
          </p>

          <p className="text-xs text-neutral-400">
            © {new Date().getFullYear()} DearDay. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
