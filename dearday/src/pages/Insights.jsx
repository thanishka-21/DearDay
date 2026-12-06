import React, { useEffect, useMemo, useState } from "react";
import {
  BookHeart,
  CalendarDays,
  Heart,
  PenLine,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { fetchJournalEntries } from "../utils/journalApi";

export default function Insights() {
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
        console.error("Insights loading failed:", error);
      }
    }

    loadEntries();

    return () => {
      cancelled = true;
    };
  }, []);

  const totalEntries = entries.length;

  const totalWords = entries.reduce((total, entry) => {
    return (
      total +
      (entry.content.trim()
        ? entry.content.trim().split(/\s+/).filter(Boolean).length
        : 0)
    );
  }, 0);

  const writingDays = new Set(
    entries
      .map((entry) => {
        const date = new Date(entry.date || entry.updatedAt);

        return Number.isNaN(date.getTime())
          ? null
          : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
      })
      .filter(Boolean)
  ).size;

  const moodCounts = entries.reduce((counts, entry) => {
    if (entry.mood) {
      counts[entry.mood] = (counts[entry.mood] || 0) + 1;
    }
    return counts;
  }, {});

  const sortedMoods = Object.entries(moodCounts).sort(
    (a, b) => b[1] - a[1]
  );

  const topMood = sortedMoods[0]?.[0] || "Not available";

  const moodEmojis = {
    Happy: "😊",
    Calm: "😌",
    Grateful: "🥰",
    Sad: "😔",
    Anxious: "😟",
    Excited: "🤩",
  };

  const stats = [
    {
      title: "Journal Entries",
      value: totalEntries,
      description: "Memories you've recorded",
      icon: BookHeart,
    },
    {
      title: "Writing Days",
      value: writingDays,
      description: "Days with journal activity",
      icon: CalendarDays,
    },
    {
      title: "Words Written",
      value: totalWords,
      description: "Words in your journal",
      icon: PenLine,
    },
    {
      title: "Favorite Mood",
      value: `${moodEmojis[topMood] || "✨"} ${topMood}`,
      description: "Your most recorded mood",
      icon: Heart,
    },
  ];

  return (
    <main className="min-h-screen px-5 py-9 text-[#f5f3ff] md:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="aurora-enter mb-9">
          <div className="mb-3 flex items-center gap-3 text-violet-300">
            <TrendingUp size={25} />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]">
              Your personal growth
            </span>
          </div>

          <h1 className="aurora-gradient-text text-4xl font-bold">
            Insights
          </h1>

          <p className="mt-2 text-sm text-[#aaa5c5]">
            Every entry tells a story. Discover yours.
          </p>
        </header>

        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className={`aurora-card aurora-enter aurora-delay-${Math.min(index + 1, 4)} p-6`}
              >
                <div className="mb-5 flex items-center justify-between">
                  <div className="rounded-xl bg-violet-500/15 p-3 text-violet-300">
                    <Icon size={21} />
                  </div>

                  <Sparkles size={17} className="text-violet-400/50" />
                </div>

                <p className="text-sm text-[#aaa5c5]">
                  {stat.title}
                </p>

                <h2 className="mt-2 break-words text-3xl font-bold text-white">
                  {stat.value}
                </h2>

                <p className="mt-2 text-xs text-[#aaa5c5]">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="aurora-card aurora-enter p-6 md:p-8">
            <div className="mb-6 flex items-center gap-3">
              <Heart className="text-pink-300" size={22} />
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Mood Overview
                </h2>
                <p className="text-xs text-[#aaa5c5]">
                  The emotions you've recorded
                </p>
              </div>
            </div>

            {sortedMoods.length > 0 ? (
              <div className="space-y-5">
                {sortedMoods.map(([mood, count]) => {
                  const percentage = Math.round(
                    (count / totalEntries) * 100
                  );

                  return (
                    <div key={mood}>
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm text-violet-100">
                          {moodEmojis[mood] || "✨"} {mood}
                        </span>

                        <span className="text-xs text-[#aaa5c5]">
                          {count} · {percentage}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-pink-400 transition-all duration-700"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-[#aaa5c5]">
                Your mood overview will appear when you start
                recording moods in your journal.
              </p>
            )}
          </section>

          <section className="aurora-card aurora-enter aurora-delay-1 flex flex-col justify-between p-6 md:p-8">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <Sparkles size={22} className="text-violet-300" />
                <h2 className="text-lg font-semibold text-white">
                  Your Personal Growth
                </h2>
              </div>

              <p className="text-sm leading-7 text-[#aaa5c5]">
                Every entry is a step towards understanding
                yourself. Your thoughts, feelings and little
                moments are becoming a collection of memories.
              </p>

              <div className="mt-7 rounded-2xl border border-violet-400/15 bg-violet-500/10 p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-300">
                  A little reminder
                </p>

                <p className="mt-3 text-lg font-medium leading-7 text-white">
                  "You don't have to make every day perfect.
                  Just make it yours."
                </p>
              </div>
            </div>

            <p className="mt-6 text-xs text-[#aaa5c5]">
              Keep writing. Keep growing. Keep being you. 💜
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}