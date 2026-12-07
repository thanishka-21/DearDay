
import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Smile,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  getUsageSeconds,
  formatUsageTime,
} from "../utils/usageTracker";
import {
  createEntry,
  type JournalEntry,
} from "../utils/journalStorage";
import {
  fetchJournalEntries,
  createJournalEntry,
  deleteJournalEntry,
} from "../utils/journalApi";

const API_URL = "https://dearday-production.up.railway.app/api/auth";

const moods = [
  { label: "Happy", icon: "☀️" },
  { label: "Calm", icon: "🌿" },
  { label: "Okay", icon: "☁️" },
  { label: "Sad", icon: "🌧️" },
  { label: "Anxious", icon: "🌊" },
  { label: "Excited", icon: "✨" },
  { label: "Hopeful", icon: "🌸" },
  { label: "Grateful", icon: "🥰" },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "My journal", icon: BookOpen, path: "/journal" },
  { label: "Calendar", icon: CalendarDays, path: "/calendar" },
  { label: "Insights", icon: BarChart3, path: "/insights" },
];

type CurrentUser = {
  id: number;
  full_name: string;
  email: string;
};

type AuthMeResponse = {
  success: boolean;
  user?: CurrentUser;
  message?: string;
};

function Brand() {
  return (
    <Link to="/dashboard" className="flex items-center gap-3">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#DCD0FF] shadow-lg shadow-violet-950/30">
        <span className="font-serif text-3xl font-semibold text-[#29213F]">
          D
        </span>
        <Sparkles
          size={11}
          className="absolute right-1 top-1 text-[#7656B5]"
        />
      </span>
      <span className="text-xl font-bold tracking-tight text-white">
        DearDay<span className="text-violet-300">.</span>
      </span>
    </Link>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-[2px] text-violet-300/80">
      {children}
    </p>
  );
}

function StatCard({
  label,
  value,
  note,
  icon: Icon,
  delay,
}: {
  label: string;
  value: string | number;
  note: string;
  icon: typeof BookOpen;
  delay: string;
}) {
  return (
    <div className={`aurora-card aurora-enter ${delay} p-5 sm:p-6`}>
      <div className="flex items-center justify-between">
        <span className="text-xs text-violet-100/75">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-5 text-3xl font-bold tracking-tight text-white">
        {value}
      </p>
      <p className="mt-2 text-xs text-violet-100/60">{note}</p>
    </div>
  );
}

function getMoodIcon(mood: string) {
  return moods.find((item) => item.label === mood)?.icon ?? "📝";
}

function formatEntryDate(dateValue: string) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return dateValue;

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getLocalDateKey(dateValue: string) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSavedUser(): CurrentUser | null {
  try {
    return JSON.parse(
      localStorage.getItem("dearday_user") || "null"
    );
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(
    getSavedUser
  );

  const [authReady, setAuthReady] = useState(false);

  const displayName =
    currentUser?.full_name?.trim() || "Your account";

  const avatarInitial =
    displayName.charAt(0).toUpperCase() || "D";

  // Verify the login token with the backend.
  useEffect(() => {
    let cancelled = false;

    async function verifyUser() {
      const token = localStorage.getItem("dearday_token");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await fetch(`${API_URL}/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data: AuthMeResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Session expired.");
        }

        if (cancelled) return;

        const verifiedUser = data.user || getSavedUser();

        if (!verifiedUser?.id) {
          throw new Error("User information is missing.");
        }

        localStorage.setItem(
          "dearday_user",
          JSON.stringify(verifiedUser)
        );

        setCurrentUser(verifiedUser);
        setAuthReady(true);
      } catch (error) {
        if (cancelled) return;

        console.error("Authentication error:", error);

        localStorage.removeItem("dearday_token");
        localStorage.removeItem("dearday_user");

        navigate("/login", { replace: true });
      }
    }

    verifyUser();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const [usageSeconds, setUsageSeconds] = useState<number>(
    () => getUsageSeconds()
  );

  useEffect(() => {
    const updateUsage = () => {
      setUsageSeconds(getUsageSeconds());
    };

    updateUsage();

    const timer = window.setInterval(updateUsage, 1000);

    window.addEventListener("storage", updateUsage);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("storage", updateUsage);
    };
  }, []);

  // Load journal entries from MySQL after account verification.
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    if (!authReady || !currentUser?.id) return;

    let cancelled = false;

    async function loadEntries() {
      try {
        const data = await fetchJournalEntries();

        if (!cancelled) {
          setEntries(data);
        }
      } catch (error) {
        console.error("Journal loading error:", error);

        if (!cancelled) {
          setSavedMessage("Unable to load journal entries. Please try again.");
        }
      }
    }

    loadEntries();

    return () => {
      cancelled = true;
    };
  }, [authReady, currentUser?.id]);

  const moodStorageKey = currentUser?.id
    ? `dearday_mood_user_${currentUser.id}`
    : null;

  const [selectedMood, setSelectedMood] = useState("Calm");

  useEffect(() => {
    if (!authReady || !moodStorageKey) return;

    try {
      setSelectedMood(
        localStorage.getItem(moodStorageKey) || "Calm"
      );
    } catch {
      setSelectedMood("Calm");
    }
  }, [authReady, moodStorageKey]);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeNav, setActiveNav] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [entryTitle, setEntryTitle] = useState("");
  const [entryContent, setEntryContent] = useState("");
  const [entryMood, setEntryMood] = useState("Calm");
  const [savedMessage, setSavedMessage] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  // Save mood separately for each account.
  useEffect(() => {
    if (!authReady || !moodStorageKey) return;

    try {
      localStorage.setItem(moodStorageKey, selectedMood);
    } catch (error) {
      console.error("Mood save error:", error);
    }
  }, [selectedMood, authReady, moodStorageKey]);

  useEffect(() => {
    if (!savedMessage) return;

    const timer = window.setTimeout(
      () => setSavedMessage(""),
      2800
    );

    return () => window.clearTimeout(timer);
  }, [savedMessage]);

  useEffect(() => {
    if (!showEntryModal) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowEntryModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showEntryModal]);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    const sorted = [...entries].sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    );

    if (!query) return sorted;

    return sorted.filter(
      (entry) =>
        entry.title.toLowerCase().includes(query) ||
        entry.content.toLowerCase().includes(query) ||
        entry.mood.toLowerCase().includes(query)
    );
  }, [entries, searchQuery]);

  const currentMood =
    moods.find((mood) => mood.label === selectedMood) ?? moods[1];

  // Count distinct dates that contain journal entries.
  const writingDays = useMemo(() => {
    const dates = entries
      .map((entry) => getLocalDateKey(entry.date))
      .filter(Boolean);

    return new Set(dates).size;
  }, [entries]);

  // Calculate the current week's activity.
  const weeklyActivity = useMemo(() => {
    const today = new Date();
    const monday = new Date(today);
    const day = today.getDay();

    monday.setDate(today.getDate() - ((day + 6) % 7));
    monday.setHours(0, 0, 0, 0);

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      return {
        day: date.toLocaleDateString("en-IN", {
          weekday: "short",
        }),
        key: getLocalDateKey(date.toISOString()),
        count: 0,
      };
    });

    entries.forEach((entry) => {
      const entryDate = getLocalDateKey(entry.date);

      const matchingDay = days.find(
        (item) => item.key === entryDate
      );

      if (matchingDay) matchingDay.count += 1;
    });

    const maximum = Math.max(
      1,
      ...days.map((item) => item.count)
    );

    return days.map((item) => ({
      ...item,
      height: item.count
        ? Math.max(18, (item.count / maximum) * 100)
        : 5,
    }));
  }, [entries]);

  // Create a journal entry directly in MySQL.
  async function handleCreateEntry(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!entryTitle.trim() || !entryContent.trim()) return;

    if (!currentUser?.id) {
      setSavedMessage("Please log in before creating an entry.");
      return;
    }

    try {
      const newEntry = createEntry(
        entryTitle,
        entryContent,
        entryMood
      );

      const result = await createJournalEntry(newEntry);

      const savedEntry = {
        ...newEntry,
        id: result.id || newEntry.id,
      };

      setEntries((previous) => [savedEntry, ...previous]);
      setSelectedMood(entryMood);
      setEntryTitle("");
      setEntryContent("");
      setEntryMood("Calm");
      setShowEntryModal(false);
      setSavedMessage("Your new memory has been saved!");
    } catch (error) {
      console.error("Journal create error:", error);
      setSavedMessage("Unable to save entry. Please try again.");
    }
  }

  // Delete a journal entry from MySQL.
  async function handleDeleteEntry(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this journal entry?"
    );

    if (!confirmed) return;

    try {
      await deleteJournalEntry(id);

      setEntries((previous) =>
        previous.filter((entry) => entry.id !== id)
      );

      setSavedMessage("Journal entry deleted.");
    } catch (error) {
      console.error("Journal delete error:", error);
      setSavedMessage("Unable to delete entry. Please try again.");
    }
  }

  function openNewEntry() {
    setShowEntryModal(true);
    setMenuOpen(false);
  }

  function handleLogout() {
    const confirmed = window.confirm(
      "Are you sure you want to log out?"
    );

    if (!confirmed) return;

    localStorage.removeItem("dearday_token");
    localStorage.removeItem("dearday_user");

    navigate("/login", { replace: true });
  }

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Avoid briefly showing the dashboard before login verification.
  if (!authReady) {
    return (
      <main className="aurora-theme grid min-h-screen place-items-center bg-[#090817] text-white">
        <div className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-blue-500 text-2xl font-bold">
            d.
          </div>

          <p className="mt-5 text-sm font-semibold text-white">
            Loading your DearDay...
          </p>

          <p className="mt-2 text-xs text-violet-100/60">
            Preparing your personal space
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="aurora-theme min-h-screen bg-[#090817] text-white">
      <div className="flex min-h-screen">
        {menuOpen && (
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`aurora-sidebar fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col border-r px-5 py-7 transition-transform duration-300 lg:static lg:translate-x-0 ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <Brand />

            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg p-2 text-violet-200/70 hover:bg-white/10 lg:hidden"
              aria-label="Close sidebar"
            >
              <X size={19} />
            </button>
          </div>

          <div className="mt-12">
            <SectionLabel>Your workspace</SectionLabel>

            <nav className="mt-4 space-y-2">
              {navigation.map(({ label, icon: Icon, path }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setActiveNav(label);
                    setMenuOpen(false);
                    navigate(path);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm ${
                    activeNav === label
                      ? "aurora-nav-active"
                      : "aurora-nav-item"
                  }`}
                >
                  <Icon size={18} />
                  {label}

                  {label === "My journal" && (
                    <span className="ml-auto rounded-full bg-violet-400/10 px-2 py-0.5 text-[10px] text-violet-200">
                      {entries.length}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="mt-10">
            <SectionLabel>Personal space</SectionLabel>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate("/settings");
              }}
              className="aurora-nav-item mt-4 flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm"
            >
              <Settings size={18} />
              Settings
            </button>
          </div>

          <div className="mt-auto">
            <div className="relative overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-violet-500/15 via-indigo-500/10 to-blue-500/10 p-4">
              <div className="aurora-orb absolute -right-7 -top-7 h-24 w-24 rounded-full bg-violet-400/20 blur-2xl" />

              <Sparkles
                className="relative text-violet-300"
                size={21}
              />

              <p className="relative mt-4 text-sm font-semibold text-white">
                A gentle reminder
              </p>

              <p className="relative mt-2 text-xs leading-6 text-violet-100/65">
                You don't have to have it all figured out today.
                Just take one little step.
              </p>
            </div>

            {/* Logged-in account */}
            <div className="mt-5 flex items-center gap-3 border-t border-violet-200/10 pt-5">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-violet-400 to-blue-500 text-sm font-bold text-white">
                {avatarInitial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {displayName}
                </p>

                <p className="truncate text-xs text-violet-100/65">
                  {currentUser?.email}
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                aria-label="Log out"
                className="rounded-lg p-2 text-violet-200/60 transition hover:bg-rose-400/10 hover:text-rose-300"
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          <header className="aurora-topbar sticky top-0 z-30 flex h-[76px] items-center justify-between border-b px-5 sm:px-8 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-xl border border-violet-300/15 text-violet-100 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu size={19} />
              </button>

              <div>
                <p className="text-sm font-semibold text-white">
                  {activeNav}
                </p>

                <p className="hidden text-xs text-violet-100/60 sm:block">
                  Your personal space to reflect
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <div className="hidden items-center gap-2 rounded-xl border border-violet-300/15 bg-white/[0.04] px-3 py-2 sm:flex">
                <Search
                  size={15}
                  className="text-violet-200/60"
                />

                <input
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Search entries..."
                  className="w-36 bg-transparent text-xs text-white outline-none placeholder:text-violet-100/55"
                />
              </div>

              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() =>
                    setShowNotifications((value) => !value)
                  }
                  className="relative rounded-xl p-2 text-violet-100/75 transition hover:bg-white/10 hover:text-white"
                >
                  <Bell size={18} />

                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-fuchsia-400" />
                </button>

                {showNotifications && (
                  <div className="aurora-glass aurora-popup absolute right-0 top-12 z-50 w-64 rounded-2xl p-4 shadow-2xl">
                    <p className="text-sm font-semibold text-white">
                      You're all caught up
                    </p>

                    <p className="mt-2 text-xs leading-5 text-violet-100/65">
                      Your journal is ready whenever you want to write.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 border-l border-violet-200/10 pl-3 sm:pl-5">
                <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-violet-400 to-blue-500 text-sm font-bold text-white">
                  {avatarInitial}
                </div>

                <ChevronDown
                  size={15}
                  className="text-violet-200/60"
                />
              </div>
            </div>
          </header>

          <div className="aurora-scrollbar mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
            {/* Welcome */}
            <section className="aurora-enter flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <SectionLabel>{today}</SectionLabel>

                <h1 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-[42px]">
                  Good day
                  <span className="aurora-gradient-text">. ☀️</span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-7 text-violet-100/65">
                  Take a breath. This is your space to pause,
                  reflect and celebrate your little moments.
                </p>
              </div>

              <button
                type="button"
                onClick={openNewEntry}
                className="aurora-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"
              >
                <Plus size={17} />
                New entry
              </button>
            </section>

            {/* Statistics */}
            <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Journal entries"
                value={entries.length}
                note="Your saved memories"
                icon={BookOpen}
                delay="aurora-delay-1"
              />

              <StatCard
                label="Writing days"
                value={`${writingDays} days`}
                note="Distinct days with entries"
                icon={Activity}
                delay="aurora-delay-2"
              />

              <StatCard
                label="Today's mood"
                value={`${currentMood.icon} ${selectedMood}`}
                note="Your current check-in"
                icon={Heart}
                delay="aurora-delay-3"
              />

              <StatCard
                label="Reflection time"
                value={formatUsageTime(usageSeconds)}
                note="Time spent on DearDay ✨"
                icon={Clock3}
                delay="aurora-delay-4"
              />
            </section>

            {/* Dashboard columns */}
            <section className="mt-8 grid items-start gap-6 xl:grid-cols-[1.55fr_1fr]">
              <div className="space-y-6">
                {/* Mood check-in */}
                <div className="aurora-card aurora-enter aurora-delay-1 p-6 sm:p-7">
                  <div className="flex items-start justify-between">
                    <div>
                      <SectionLabel>Daily check-in</SectionLabel>

                      <h2 className="mt-3 text-xl font-semibold text-white">
                        How are you feeling today?
                      </h2>

                      <p className="mt-2 text-xs text-violet-100/60">
                        Take a moment to check in with yourself.
                      </p>
                    </div>

                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/10 text-violet-300">
                      <Smile size={21} />
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-8">
                    {moods.map((mood) => (
                      <button
                        key={mood.label}
                        type="button"
                        onClick={() => {
                          setSelectedMood(mood.label);
                          setSavedMessage(
                            `Mood updated to ${mood.label}.`
                          );
                        }}
                        className={`aurora-mood flex flex-col items-center gap-2 rounded-xl px-2 py-4 ${
                          selectedMood === mood.label
                            ? "aurora-mood-selected"
                            : ""
                        }`}
                      >
                        <span className="text-2xl transition-transform duration-200 hover:scale-125">
                          {mood.icon}
                        </span>

                        <span className="text-[11px] text-violet-100/80">
                          {mood.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent entries */}
                <div className="aurora-card aurora-enter aurora-delay-2 p-6 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <SectionLabel>Your thoughts</SectionLabel>

                      <h2 className="mt-3 text-xl font-semibold text-white">
                        Recent entries
                      </h2>
                    </div>

                    <span className="rounded-full border border-violet-300/15 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-200">
                      {entries.length} memories
                    </span>
                  </div>

                  {/* Mobile search */}
                  <div className="mt-5 flex items-center gap-2 rounded-xl border border-violet-300/15 bg-white/[0.04] px-3 py-2 sm:hidden">
                    <Search
                      size={15}
                      className="text-violet-200/60"
                    />

                    <input
                      value={searchQuery}
                      onChange={(event) =>
                        setSearchQuery(event.target.value)
                      }
                      placeholder="Search entries..."
                      className="w-full bg-transparent text-xs text-white outline-none placeholder:text-violet-100/55"
                    />
                  </div>

                  <div className="mt-6">
                    {filteredEntries.length > 0 ? (
                      filteredEntries.slice(0, 5).map((entry) => (
                        <article
                          key={entry.id}
                          className="group border-t border-violet-200/10 py-5 first:border-t-0"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-semibold text-white">
                                  {entry.title || "Untitled entry"}
                                </h3>

                                <span className="rounded-full border border-violet-300/10 bg-violet-400/[0.08] px-2.5 py-1 text-[10px] text-violet-200/90">
                                  {getMoodIcon(entry.mood)} {entry.mood}
                                </span>
                              </div>

                              <p className="mt-2 line-clamp-3 text-xs leading-6 text-violet-100/65">
                                {entry.content || "No written content yet."}
                              </p>

                              <p className="mt-3 text-[10px] text-violet-200/55">
                                {formatEntryDate(entry.date)}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteEntry(entry.id)
                              }
                              aria-label={`Delete ${entry.title}`}
                              title="Delete entry"
                              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-400/20 px-2.5 py-2 text-xs text-rose-300 transition hover:border-rose-400/40 hover:bg-rose-400/10 hover:text-rose-200"
                            >
                              <Trash2 size={14} />

                              <span className="hidden sm:inline">
                                Delete
                              </span>
                            </button>
                          </div>
                        </article>
                      ))
                    ) : (
                      <div className="py-12 text-center">
                        <Search
                          size={25}
                          className="mx-auto text-violet-200/45"
                        />

                        <p className="mt-3 text-sm font-semibold text-white">
                          {searchQuery
                            ? "No entries found"
                            : "Your journal is waiting"}
                        </p>

                        <p className="mt-1 text-xs text-violet-100/60">
                          {searchQuery
                            ? "Try another search."
                            : "Create your first memory and it will appear here."}
                        </p>

                        {!searchQuery && (
                          <button
                            type="button"
                            onClick={openNewEntry}
                            className="aurora-primary mt-5 rounded-xl px-4 py-2.5 text-xs font-semibold"
                          >
                            Write your first entry
                          </button>
                        )}
                      </div>
                    )}

                    {filteredEntries.length > 5 && (
                      <button
                        type="button"
                        onClick={() => navigate("/journal")}
                        className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-violet-300 transition hover:text-white"
                      >
                        View all entries
                        <ArrowRight size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right column */}
              <div className="space-y-6">
                {/* Inspiration */}
                <div className="relative overflow-hidden rounded-[22px] border border-violet-300/20 bg-gradient-to-br from-violet-600/25 via-indigo-600/15 to-blue-600/20 p-6 shadow-xl shadow-violet-950/20 sm:p-7">
                  <div className="aurora-orb absolute -right-10 -top-10 h-40 w-40 rounded-full bg-fuchsia-400/20 blur-3xl" />

                  <div className="relative flex justify-between">
                    <SectionLabel>Today's inspiration</SectionLabel>

                    <Sparkles
                      size={19}
                      className="text-fuchsia-200"
                    />
                  </div>

                  <h2 className="relative mt-6 max-w-xs text-2xl font-semibold leading-tight text-white">
                    What is one thing you want to remember about today?
                  </h2>

                  <p className="relative mt-4 text-xs leading-6 text-violet-100/70">
                    You don't need perfect words. Just write what feels true.
                  </p>

                  <button
                    type="button"
                    onClick={openNewEntry}
                    className="aurora-primary relative mt-7 inline-flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-semibold"
                  >
                    Start writing
                    <ArrowRight size={14} />
                  </button>
                </div>

                {/* Weekly activity */}
                <div className="aurora-card p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <SectionLabel>Your consistency</SectionLabel>

                      <h2 className="mt-3 text-lg font-semibold text-white">
                        This week
                      </h2>
                    </div>

                    <CalendarDays
                      size={19}
                      className="text-violet-300"
                    />
                  </div>

                  <div className="mt-8 flex h-36 items-end justify-between gap-3">
                    {weeklyActivity.map((item) => (
                      <div
                        key={item.key}
                        className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                        title={`${item.count} ${
                          item.count === 1 ? "entry" : "entries"
                        }`}
                      >
                        <div className="flex h-full w-full items-end">
                          <div
                            className={`w-full rounded-t-md transition-all duration-700 ${
                              item.count > 0
                                ? "bg-gradient-to-t from-violet-600 to-fuchsia-300 shadow-lg shadow-violet-500/20"
                                : "bg-violet-300/10"
                            }`}
                            style={{
                              height: `${item.height}%`,
                            }}
                          />
                        </div>

                        <span className="text-[10px] text-violet-100/60">
                          {item.day}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-2 border-t border-violet-200/10 pt-5">
                    <div className="flex items-center gap-2">
                      <Activity
                        size={16}
                        className="text-violet-300"
                      />

                      <p className="text-xs text-violet-100/65">
                        Your actual writing activity
                      </p>
                    </div>

                    <span className="text-xs font-semibold text-violet-200">
                      {weeklyActivity.reduce(
                        (total, item) => total + item.count,
                        0
                      )}{" "}
                      entries
                    </span>
                  </div>
                </div>

                {/* Privacy card */}
                <div className="aurora-glass flex items-start gap-4 rounded-2xl p-5">
                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-emerald-300"
                  />

                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Your space, your pace.
                    </h3>

                    <p className="mt-1.5 text-xs leading-6 text-violet-100/65">
                      Your journal experience should always feel personal
                      and private.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <footer className="mt-10 flex flex-col justify-between gap-3 border-t border-violet-200/10 py-6 sm:flex-row">
              <p className="text-xs text-violet-100/55">
                DearDay · A little more present. A little more you.
              </p>

              <p className="text-xs text-violet-100/55">
                Take it one day at a time ✨
              </p>
            </footer>
          </div>
        </div>
      </div>

      {/* New journal entry modal */}
      {showEntryModal && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#050510]/75 p-4 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowEntryModal(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="entry-modal-title"
            className="aurora-glass aurora-popup aurora-scrollbar max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[26px] p-6 shadow-2xl shadow-violet-950/40 sm:p-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <SectionLabel>Make a memory</SectionLabel>

                <h2
                  id="entry-modal-title"
                  className="mt-3 text-2xl font-bold text-white"
                >
                  A new journal entry
                </h2>

                <p className="mt-2 text-xs text-violet-100/65">
                  Put your thoughts into words. This space is yours.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEntryModal(false)}
                aria-label="Close modal"
                className="grid h-9 w-9 place-items-center rounded-full border border-violet-200/15 text-violet-100/80 transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleCreateEntry}
              className="mt-7 space-y-5"
            >
              <div>
                <label
                  htmlFor="entry-title"
                  className="mb-2 block text-xs font-semibold text-violet-100/90"
                >
                  Entry title
                </label>

                <input
                  id="entry-title"
                  required
                  maxLength={100}
                  value={entryTitle}
                  onChange={(event) =>
                    setEntryTitle(event.target.value)
                  }
                  placeholder="Give this moment a title..."
                  className="aurora-control w-full rounded-xl px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-content"
                  className="mb-2 block text-xs font-semibold text-violet-100/90"
                >
                  Your thoughts
                </label>

                <textarea
                  id="entry-content"
                  required
                  rows={6}
                  maxLength={5000}
                  value={entryContent}
                  onChange={(event) =>
                    setEntryContent(event.target.value)
                  }
                  placeholder="Start writing here..."
                  className="aurora-control w-full resize-y rounded-xl px-4 py-3 text-sm leading-7"
                />

                <p className="mt-1 text-right text-[10px] text-violet-100/60">
                  {entryContent.length}/5000
                </p>
              </div>

              <div>
                <label
                  htmlFor="entry-mood"
                  className="mb-2 block text-xs font-semibold text-violet-100/90"
                >
                  How are you feeling?
                </label>

                <select
                  id="entry-mood"
                  value={entryMood}
                  onChange={(event) =>
                    setEntryMood(event.target.value)
                  }
                  className="aurora-control w-full rounded-xl px-4 py-3 text-sm"
                >
                  {moods.map((mood) => (
                    <option
                      key={mood.label}
                      value={mood.label}
                      className="bg-[#17152f] text-white"
                    >
                      {mood.icon} {mood.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-violet-200/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowEntryModal(false)}
                  className="rounded-xl border border-violet-200/20 px-5 py-3 text-sm font-medium text-violet-100/85 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="aurora-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  <Check size={16} />
                  Save entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Save confirmation */}
      {savedMessage && (
        <div
          role="status"
          className="aurora-glass aurora-popup fixed bottom-5 right-5 z-[70] flex max-w-[calc(100vw-40px)] items-center gap-3 rounded-2xl px-5 py-4 text-sm text-white shadow-2xl"
        >
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-300">
            <Check size={16} />
          </span>

          {savedMessage}
        </div>
      )}
    </main>
  );
}
