import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  BookHeart,
  Check,
  Clock3,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";

import {
  createEntry,
  type JournalEntry,
} from "../utils/journalStorage";

import {
  fetchJournalEntries,
  createJournalEntry,
  updateJournalEntry,
  deleteJournalEntry,
} from "../utils/journalApi";

const moods = [
  { label: "Happy", emoji: "😊" },
  { label: "Calm", emoji: "😌" },
  { label: "Grateful", emoji: "🥰" },
  { label: "Sad", emoji: "😔" },
  { label: "Anxious", emoji: "😟" },
  { label: "Excited", emoji: "🤩" },
];

export default function JournalPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(
    searchParams.get("id")
  );
  const [search, setSearch] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Loading entries...");

  // Load journal entries from MySQL
  useEffect(() => {
    let cancelled = false;

    async function loadEntries() {
      try {
        const data = await fetchJournalEntries();

        if (!cancelled) {
          setEntries(data);
          setSaveStatus("All changes saved");
        }
      } catch (error) {
        console.error("Journal loading failed:", error);

        if (!cancelled) {
          setSaveStatus("Unable to load entries");
        }
      }
    }

    loadEntries();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeEntry =
    entries.find((entry) => entry.id === activeId) ?? null;

  const filteredEntries = useMemo(() => {
    const term = search.toLowerCase().trim();

    return entries
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(term) ||
          entry.content.toLowerCase().includes(term)
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
      );
  }, [entries, search]);

  const wordCount = activeEntry
    ? activeEntry.content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  // Create new entry in MySQL
  async function createNewEntry() {
    try {
      setSaveStatus("Saving...");

      const entry = createEntry("", "", "Calm");
      const result = await createJournalEntry(entry);

      const savedEntry = {
        ...entry,
        id: result.entry?.id || result.id || entry.id,
      };

      setEntries((previous) => [savedEntry, ...previous]);
      setActiveId(savedEntry.id);
      setSearch("");
      setSaveStatus("All changes saved");
    } catch (error) {
      console.error("Entry creation failed:", error);
      setSaveStatus("Unable to save entry");
    }
  }

  // Update entry in MySQL
  function editActive(updates: Partial<JournalEntry>) {
    if (!activeId) return;

    const updatedAt = new Date().toISOString();

    setEntries((previous) =>
      previous.map((entry) =>
        entry.id === activeId
          ? { ...entry, ...updates, updatedAt }
          : entry
      )
    );

    setSaveStatus("Saving...");

    updateJournalEntry(activeId, updates)
      .then(() => {
        setSaveStatus("All changes saved");
      })
      .catch((error) => {
        console.error("Entry update failed:", error);
        setSaveStatus("Unable to save changes");
      });
  }

  // Toggle favorite in MySQL
  function toggleFavorite(entry: JournalEntry) {
    const updates = { favorite: !entry.favorite };

    setEntries((previous) =>
      previous.map((item) =>
        item.id === entry.id ? { ...item, ...updates } : item
      )
    );

    setSaveStatus("Saving...");

    updateJournalEntry(entry.id, updates)
      .then(() => {
        setSaveStatus("All changes saved");
      })
      .catch((error) => {
        console.error("Favorite update failed:", error);
        setSaveStatus("Unable to save changes");
      });
  }

  // Delete entry from MySQL
  async function confirmDelete() {
    if (!activeId) return;

    try {
      setSaveStatus("Deleting...");

      await deleteJournalEntry(activeId);

      setEntries((previous) =>
        previous.filter((entry) => entry.id !== activeId)
      );

      setActiveId(null);
      setDeleteOpen(false);
      setSaveStatus("All changes saved");
    } catch (error) {
      console.error("Entry deletion failed:", error);
      setSaveStatus("Unable to delete entry");
    }
  }

  // Automatically select latest entry
  useEffect(() => {
    if (!activeId && entries.length > 0) {
      const latest = [...entries].sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() -
          new Date(a.updatedAt).getTime()
      )[0];

      setActiveId(latest.id);
    }
  }, [activeId, entries]);

  const formattedDate = activeEntry
    ? new Date(activeEntry.updatedAt).toLocaleString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  return (
    <div className="min-h-screen text-[#f5f3ff]">
      <header className="aurora-topbar sticky top-0 z-20 flex h-[72px] items-center justify-between border-b px-5 md:px-10">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 text-sm text-[#aaa5c5] transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <div className="flex items-center gap-2">
          <BookHeart size={21} className="text-violet-300" />
          <span className="text-lg font-semibold tracking-tight">
            DearDay
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#aaa5c5]">
          <Check size={15} className="text-green-400" />
          <span className="hidden sm:inline">{saveStatus}</span>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1440px] grid-cols-1 md:min-h-[calc(100vh-72px)] md:grid-cols-[320px_1fr]">
        <aside className="aurora-sidebar border-b p-5 md:border-b-0 md:border-r md:p-7">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-violet-300">
                Your personal space
              </p>
              <h1 className="mt-2 text-2xl font-semibold">
                My journal
              </h1>
            </div>

            <button
              onClick={createNewEntry}
              className="aurora-primary flex h-10 w-10 items-center justify-center rounded-xl"
              title="Create new entry"
            >
              <Plus size={19} />
            </button>
          </div>

          <div className="mb-5 flex items-center gap-2 rounded-xl border border-violet-400/20 bg-[#100e27] px-3">
            <Search size={17} className="text-violet-300" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your entries..."
              className="aurora-control h-11 border-0 bg-transparent text-sm outline-none"
            />
          </div>

          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#aaa5c5]">
              All entries
            </span>
            <span className="text-xs text-[#aaa5c5]">
              {entries.length}
            </span>
          </div>

          <div className="aurora-scrollbar space-y-2 md:max-h-[calc(100vh-260px)] md:overflow-y-auto">
            {filteredEntries.length === 0 ? (
              <div className="rounded-xl border border-dashed border-violet-400/25 p-5 text-center">
                <p className="text-sm text-[#aaa5c5]">
                  {search
                    ? "No matching entries found."
                    : "Your journal is waiting for its first story."}
                </p>

                {!search && (
                  <button
                    onClick={createNewEntry}
                    className="mt-3 text-sm font-semibold text-violet-300 underline underline-offset-4"
                  >
                    Write your first entry
                  </button>
                )}
              </div>
            ) : (
              filteredEntries.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => setActiveId(entry.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    activeId === entry.id
                      ? "border-violet-400/40 bg-violet-500/15"
                      : "border-transparent hover:border-violet-400/20 hover:bg-violet-500/10"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#aaa5c5]">
                      {new Date(entry.updatedAt).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short" }
                      )}
                    </span>

                    <span className="flex items-center gap-1">
                      {entry.favorite && (
                        <Star
                          size={13}
                          className="fill-amber-400 text-amber-400"
                        />
                      )}
                      <span>
                        {moods.find(
                          (mood) => mood.label === entry.mood
                        )?.emoji ?? "📝"}
                      </span>
                    </span>
                  </div>

                  <p className="mt-2 truncate text-sm font-semibold text-white">
                    {entry.title || "Untitled entry"}
                  </p>

                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#aaa5c5]">
                    {entry.content || "Start writing your thoughts..."}
                  </p>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="min-w-0 px-5 py-8 md:px-14 md:py-12">
          {activeEntry ? (
            <div className="aurora-enter mx-auto max-w-[780px]">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#aaa5c5]">
                  <Clock3 size={14} />
                  Last updated {formattedDate}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleFavorite(activeEntry)}
                    className={`rounded-lg border p-2.5 transition ${
                      activeEntry.favorite
                        ? "border-amber-400/30 bg-amber-400/10 text-amber-300"
                        : "border-violet-400/20 text-[#aaa5c5] hover:bg-violet-500/15"
                    }`}
                    title="Toggle favorite"
                  >
                    <Star
                      size={17}
                      className={
                        activeEntry.favorite ? "fill-current" : ""
                      }
                    />
                  </button>

                  <button
                    onClick={() => setDeleteOpen(true)}
                    className="rounded-lg border border-red-400/20 p-2.5 text-[#aaa5c5] transition hover:bg-red-500/15 hover:text-red-300"
                    title="Delete entry"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <input
                value={activeEntry.title}
                onChange={(event) =>
                  editActive({ title: event.target.value })
                }
                placeholder="Give this day a title..."
                className="mb-5 w-full border-none bg-transparent text-3xl font-semibold tracking-tight text-white outline-none placeholder:text-violet-300/40 md:text-4xl"
              />

              <div className="mb-8 flex flex-wrap items-center gap-2">
                <span className="mr-2 text-xs font-medium text-[#aaa5c5]">
                  Today's mood
                </span>

                {moods.map((mood) => (
                  <button
                    key={mood.label}
                    onClick={() => editActive({ mood: mood.label })}
                    className={`aurora-mood rounded-full border px-3 py-1.5 text-xs ${
                      activeEntry.mood === mood.label
                        ? "aurora-mood-selected text-white"
                        : "text-[#aaa5c5]"
                    }`}
                  >
                    {mood.emoji} {mood.label}
                  </button>
                ))}
              </div>

              <textarea
                value={activeEntry.content}
                onChange={(event) =>
                  editActive({ content: event.target.value })
                }
                placeholder="Start writing. This is your space to reflect, dream, and be yourself..."
                className="min-h-[420px] w-full resize-y border-none bg-transparent text-[15px] leading-8 text-violet-100 outline-none placeholder:text-violet-300/35"
              />

              <div className="mt-5 flex items-center justify-between border-t border-violet-400/15 pt-4 text-xs text-[#aaa5c5]">
                <span>{wordCount} words</span>
                <span>Your thoughts, your space.</span>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[55vh] flex-col items-center justify-center text-center">
              <div className="aurora-card mb-5 flex h-16 w-16 items-center justify-center">
                <BookHeart size={27} className="text-violet-300" />
              </div>

              <h2 className="text-xl font-semibold">
                A space just for you
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-[#aaa5c5]">
                Capture your thoughts, celebrate little moments,
                and make every day meaningful.
              </p>

              <button
                onClick={createNewEntry}
                className="aurora-primary mt-6 rounded-xl px-5 py-3 text-sm font-medium"
              >
                <span className="flex items-center gap-2">
                  <Plus size={16} />
                  Create your first entry
                </span>
              </button>
            </div>
          )}
        </section>
      </main>

      {deleteOpen && (
        <div className="aurora-popup fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-5 backdrop-blur-sm">
          <div className="aurora-card w-full max-w-sm p-6">
            <h2 className="text-lg font-semibold text-white">
              Delete this entry?
            </h2>

            <p className="mt-2 text-sm leading-6 text-[#aaa5c5]">
              This journal entry will be permanently removed from
              this browser.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setDeleteOpen(false)}
                className="rounded-lg border border-violet-400/20 px-4 py-2 text-sm text-[#aaa5c5] hover:bg-violet-500/10"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}