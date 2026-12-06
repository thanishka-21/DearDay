import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  BookHeart,
} from "lucide-react";
import { fetchJournalEntries } from "../utils/journalApi";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [entries, setEntries] = useState([]);

  // Load entries from MySQL
  useEffect(() => {
    let cancelled = false;

    async function loadEntries() {
      try {
        const data = await fetchJournalEntries();

        if (!cancelled) {
          setEntries(data);
        }
      } catch (error) {
        console.error("Calendar entries loading failed:", error);
      }
    }

    loadEntries();

    return () => {
      cancelled = true;
    };
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const today = new Date();

  const entriesByDate = useMemo(() => {
    const grouped = {};

    entries.forEach((entry) => {
      // Use the journal entry date, not its last update time
      const date = new Date(entry.date || entry.updatedAt);

      if (Number.isNaN(date.getTime())) return;

      const key = dateKey(date);

      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(entry);
    });

    return grouped;
  }, [entries]);

  const selectedEntries = entriesByDate[dateKey(selectedDate)] || [];

  function changeMonth(amount) {
    setCurrentDate(new Date(year, month + amount, 1));
  }

  return (
    <main className="min-h-screen px-5 py-9 text-[#f5f3ff]">
      <div className="mx-auto max-w-6xl">
        <header className="aurora-enter mb-9">
          <div className="mb-3 flex items-center gap-3 text-violet-300">
            <CalendarDays size={25} />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Your memories
            </span>
          </div>

          <h1 className="aurora-gradient-text text-4xl font-bold">
            My Calendar
          </h1>

          <p className="mt-2 text-sm text-[#aaa5c5]">
            Every day holds a story worth remembering.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
          <section className="aurora-card aurora-enter p-5 md:p-8">
            <div className="mb-8 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-white">
                  {currentDate.toLocaleString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </h2>
                <p className="mt-1 text-xs text-[#aaa5c5]">
                  Select a date to explore your memories.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => changeMonth(-1)}
                  className="aurora-glass rounded-xl p-2.5 text-violet-200 transition hover:bg-violet-500/20"
                  aria-label="Previous month"
                >
                  <ChevronLeft size={19} />
                </button>

                <button
                  onClick={() => {
                    setCurrentDate(new Date());
                    setSelectedDate(new Date());
                  }}
                  className="aurora-glass rounded-xl px-3 py-2 text-xs text-violet-200 hover:bg-violet-500/20"
                >
                  Today
                </button>

                <button
                  onClick={() => changeMonth(1)}
                  className="aurora-glass rounded-xl p-2.5 text-violet-200 transition hover:bg-violet-500/20"
                  aria-label="Next month"
                >
                  <ChevronRight size={19} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center">
              {weekdays.map((day) => (
                <div
                  key={day}
                  className="pb-3 text-xs font-semibold text-violet-300"
                >
                  {day}
                </div>
              ))}

              {Array.from({ length: firstDay }, (_, index) => (
                <div key={`empty-${index}`} />
              ))}

              {Array.from({ length: totalDays }, (_, index) => {
                const day = index + 1;
                const date = new Date(year, month, day);

                const isToday = dateKey(date) === dateKey(today);
                const isSelected =
                  dateKey(date) === dateKey(selectedDate);

                const hasEntries = Boolean(
                  entriesByDate[dateKey(date)]?.length
                );

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(date)}
                    className={`relative flex min-h-[54px] flex-col items-center justify-center rounded-xl border text-sm transition sm:min-h-[68px] ${
                      isSelected
                        ? "border-violet-300 bg-violet-500/30 text-white shadow-lg shadow-violet-500/10"
                        : isToday
                        ? "border-blue-400/50 bg-blue-500/15 text-blue-200"
                        : "border-transparent bg-white/[0.025] text-[#ddd6fe] hover:border-violet-400/30 hover:bg-violet-500/10"
                    }`}
                  >
                    <span className={isToday ? "font-bold" : ""}>
                      {day}
                    </span>

                    {hasEntries && (
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap gap-5 border-t border-violet-400/15 pt-5 text-xs text-[#aaa5c5]">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
                Today
              </span>

              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-fuchsia-400" />
                Journal entry
              </span>

              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
                Selected
              </span>
            </div>
          </section>

          <aside className="aurora-card aurora-enter aurora-delay-1 p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-violet-500/15 p-3 text-violet-300">
                <BookHeart size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-white">
                  Daily memories
                </h2>
                <p className="text-xs text-[#aaa5c5]">
                  {selectedDate.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="mb-5 rounded-xl bg-violet-500/10 p-4">
              <p className="text-3xl font-bold text-white">
                {selectedEntries.length}
              </p>
              <p className="mt-1 text-xs text-[#aaa5c5]">
                Journal {selectedEntries.length === 1 ? "entry" : "entries"} on this date
              </p>
            </div>

            {selectedEntries.length > 0 ? (
              <div className="space-y-3">
                {selectedEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-violet-400/15 bg-white/[0.025] p-4"
                  >
                    <p className="font-medium text-white">
                      {entry.title || "Untitled entry"}
                    </p>
                    <p className="mt-1 line-clamp-3 text-xs leading-5 text-[#aaa5c5]">
                      {entry.content || "No written content yet."}
                    </p>
                    <p className="mt-2 text-xs text-violet-300">
                      {entry.mood || "No mood selected"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-6 text-[#aaa5c5]">
                No journal entries found for this date. Every new
                memory you save will appear here.
              </p>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}