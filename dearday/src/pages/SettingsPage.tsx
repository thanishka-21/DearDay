
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Palette,
  Bell,
  ShieldCheck,
  Save,
  Camera,
  Moon,
  Sparkles,
  LogOut,
  RotateCcw,
  Check,
  Heart,
  MapPin,
  CalendarDays,
  Mail,
  ChevronRight,
} from "lucide-react";

type Theme = "aurora" | "light" | "dark";

type Settings = {
  name: string;
  email: string;
  bio: string;
  birthday: string;
  gender: string;
  location: string;
  theme: Theme;
  animations: boolean;
  ambientGlow: boolean;
  compactCards: boolean;
  browserReminders: boolean;
  inAppReminders: boolean;
};

type CurrentUser = {
  id: number | string;
  full_name: string;
  email: string;
};

const defaults: Settings = {
  name: "DearDay User",
  email: "",
  bio: "Collecting little moments and making memories.",
  birthday: "",
  gender: "",
  location: "",
  theme: "aurora",
  animations: true,
  ambientGlow: true,
  compactCards: false,
  browserReminders: true,
  inAppReminders: true,
};

function getCurrentUser(): CurrentUser | null {
  try {
    return JSON.parse(
      localStorage.getItem("dearday_user") || "null"
    );
  } catch {
    return null;
  }
}

function getSettingsKey(): string {
  const user = getCurrentUser();

  if (!user?.id) {
    return "dearday-settings";
  }

  return `dearday-settings-user-${user.id}`;
}

function loadSettings(): Settings {
  try {
    const user = getCurrentUser();

    const saved = localStorage.getItem(getSettingsKey());
    const userSettings = saved ? JSON.parse(saved) : {};

    return {
      ...defaults,
      ...userSettings,
      name:
        userSettings.name ||
        user?.full_name ||
        defaults.name,
      email:
        userSettings.email ||
        user?.email ||
        defaults.email,
    };
  } catch {
    return defaults;
  }
}

type ToggleProps = {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
};

function Toggle({
  label,
  description,
  checked,
  onChange,
}: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-violet-200/10 py-5 last:border-0">
      <div>
        <h4 className="text-sm font-semibold text-white">
          {label}
        </h4>
        <p className="mt-1 text-xs text-violet-200/70">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-300 ${
          checked ? "bg-violet-500" : "bg-white/20"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition-all duration-300 ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState<Settings>(
    loadSettings
  );

  const [editing, setEditing] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const [profileDraft, setProfileDraft] = useState({
    name: settings.name,
    email: settings.email,
    bio: settings.bio,
  });

  // Save settings separately for each account.
  useEffect(() => {
    localStorage.setItem(
      getSettingsKey(),
      JSON.stringify(settings)
    );

    document.documentElement.classList.toggle(
      "aurora-motion-off",
      !settings.animations
    );

    document.body.classList.toggle(
      "aurora-glow-off",
      !settings.ambientGlow
    );
  }, [settings]);

  function update<K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSavedMessage("");
  }

  function startEditing() {
    setProfileDraft({
      name: settings.name,
      email: settings.email,
      bio: settings.bio,
    });

    setEditing(true);
  }

  function saveProfile() {
    if (!profileDraft.name.trim()) {
      setSavedMessage("Please enter your name.");
      return;
    }

    setSettings((previous) => ({
      ...previous,
      name: profileDraft.name.trim(),
      email: profileDraft.email.trim(),
      bio: profileDraft.bio.trim(),
    }));

    setEditing(false);
    setSavedMessage("Your profile has been saved!");
  }

  function cancelEditing() {
    setProfileDraft({
      name: settings.name,
      email: settings.email,
      bio: settings.bio,
    });

    setEditing(false);
  }

  function resetSettings() {
    if (
      window.confirm(
        "Reset your preferences to default settings?"
      )
    ) {
      setSettings((previous) => ({
        ...defaults,
        name: previous.name,
        email: previous.email,
        bio: previous.bio,
        birthday: previous.birthday,
        gender: previous.gender,
        location: previous.location,
      }));

      setSavedMessage(
        "Your preferences have been restored!"
      );

      setEditing(false);
    }
  }

  function logout() {
    if (
      window.confirm(
        "Are you sure you want to leave DearDay?"
      )
    ) {
      localStorage.removeItem("dearday_token");
      localStorage.removeItem("dearday_user");

      navigate("/login", { replace: true });
    }
  }

  const initials = settings.name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isLight = settings.theme === "light";

  const pageClass = isLight
    ? "bg-[#faf9fc] text-[#282334]"
    : "bg-[#090817] text-white";

  const cardClass = isLight
    ? "border-purple-100 bg-white shadow-sm"
    : "border-violet-300/15 bg-[#151329]/90 shadow-xl shadow-black/10";

  const muted = isLight
    ? "text-gray-500"
    : "text-violet-200/70";

  const inputClass = isLight
    ? "border-purple-100 bg-purple-50/50 text-gray-800 placeholder:text-gray-400 focus:border-purple-400"
    : "border-violet-300/15 bg-white/[0.04] text-white placeholder:text-violet-200/50 focus:border-violet-400";

  return (
    <main
      className={`aurora-theme relative min-h-screen overflow-hidden px-5 py-9 transition-colors duration-500 sm:px-9 ${pageClass}`}
    >
      {!isLight && (
        <>
          <div className="pointer-events-none fixed -left-32 top-20 h-80 w-80 rounded-full bg-violet-600/10 blur-[110px]" />
          <div className="pointer-events-none fixed -right-32 bottom-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-[120px]" />
        </>
      )}

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Header */}
        <header className="mb-9">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className={`mb-7 flex items-center gap-2 text-xs transition hover:text-violet-400 ${muted}`}
          >
            <ChevronRight className="rotate-180" size={15} />
            Back to Dashboard
          </button>

          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[2px] text-violet-400">
            <Sparkles size={16} />
            Personalize your space
          </div>

          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Settings
          </h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Make DearDay feel a little more like you.
          </p>
        </header>

        {savedMessage && (
          <div className="mb-6 flex items-center gap-3 rounded-2xl border border-green-400/20 bg-green-500/10 p-4 text-sm text-green-500">
            <Check size={18} />
            {savedMessage}
          </div>
        )}

        {/* Profile */}
        <section
          className={`mb-6 rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${cardClass}`}
        >
          <div className="mb-7 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400">
              <UserRound size={21} />
            </div>

            <div>
              <h2 className="font-semibold">My Profile</h2>
              <p className={`text-xs ${muted}`}>
                Your personal account details
              </p>
            </div>
          </div>

          <div className="mb-7 flex flex-wrap items-center gap-5">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-2xl font-bold text-white shadow-lg shadow-violet-500/20">
              {initials || "D"}
            </div>

            <div>
              <h3 className="font-semibold">
                {settings.name}
              </h3>

              <p className={`mt-1 text-xs ${muted}`}>
                {settings.email || "Add your email address"}
              </p>

              <p className="mt-2 text-xs text-violet-400">
                <Camera size={13} className="mr-1 inline" />
                Profile picture upload coming later
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-semibold">
              Full name

              <input
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50 ${inputClass}`}
                value={profileDraft.name}
                disabled={!editing}
                onChange={(e) =>
                  setProfileDraft((previous) => ({
                    ...previous,
                    name: e.target.value,
                  }))
                }
                placeholder="Your name"
              />
            </label>

            <label className="text-xs font-semibold">
              Email address

              <input
                type="email"
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50 ${inputClass}`}
                value={profileDraft.email}
                disabled={!editing}
                onChange={(e) =>
                  setProfileDraft((previous) => ({
                    ...previous,
                    email: e.target.value,
                  }))
                }
                placeholder="you@example.com"
              />
            </label>

            <label className="text-xs font-semibold sm:col-span-2">
              Personal bio

              <textarea
                className={`mt-2 w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50 ${inputClass}`}
                rows={3}
                value={profileDraft.bio}
                disabled={!editing}
                onChange={(e) =>
                  setProfileDraft((previous) => ({
                    ...previous,
                    bio: e.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {editing ? (
              <>
                <button
                  type="button"
                  onClick={saveProfile}
                  className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  <Save size={16} />
                  Save profile
                </button>

                <button
                  type="button"
                  onClick={cancelEditing}
                  className={`rounded-xl border px-5 py-3 text-sm transition hover:bg-violet-500/10 ${inputClass}`}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={startEditing}
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-700"
              >
                Edit profile
              </button>
            )}
          </div>
        </section>

        {/* Personal Information */}
        <section
          className={`mb-6 rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${cardClass}`}
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-pink-500/15 p-3 text-pink-400">
              <Heart size={21} />
            </div>

            <div>
              <h2 className="font-semibold">
                Personal Information
              </h2>
              <p className={`text-xs ${muted}`}>
                A few more details about you
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-xs font-semibold">
              <CalendarDays size={14} className="mr-2 inline" />
              Date of birth

              <input
                type="date"
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500/20 ${inputClass}`}
                value={settings.birthday}
                onChange={(e) =>
                  update("birthday", e.target.value)
                }
              />
            </label>

            <label className="text-xs font-semibold">
              Gender (optional)

              <select
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500/20 ${inputClass}`}
                value={settings.gender}
                onChange={(e) =>
                  update("gender", e.target.value)
                }
              >
                <option value="">Prefer not to say</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="text-xs font-semibold sm:col-span-2">
              <MapPin size={14} className="mr-2 inline" />
              Location

              <input
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2 focus:ring-violet-500/20 ${inputClass}`}
                value={settings.location}
                onChange={(e) =>
                  update("location", e.target.value)
                }
                placeholder="Your city"
              />
            </label>
          </div>
        </section>

        {/* Appearance */}
        <section
          className={`mb-6 rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${cardClass}`}
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400">
              <Palette size={21} />
            </div>

            <div>
              <h2 className="font-semibold">
                Appearance & Themes
              </h2>
              <p className={`text-xs ${muted}`}>
                Choose the atmosphere of your journal
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {([
              {
                id: "aurora",
                name: "Aurora",
                description: "Deep purple gradients",
                preview:
                  "bg-gradient-to-br from-[#17102e] via-[#4c2c85] to-[#7770cb]",
              },
              {
                id: "light",
                name: "Light",
                description: "Clean and minimal",
                preview:
                  "bg-gradient-to-br from-white to-purple-200",
              },
              {
                id: "dark",
                name: "Dark",
                description: "Calm evening mode",
                preview:
                  "bg-gradient-to-br from-gray-800 to-purple-950",
              },
            ] as const).map((theme) => (
              <button
                type="button"
                key={theme.id}
                onClick={() =>
                  update("theme", theme.id)
                }
                className={`rounded-2xl border-2 p-3 text-left transition-all duration-300 hover:-translate-y-1 ${
                  settings.theme === theme.id
                    ? "border-violet-500 shadow-lg shadow-violet-500/10"
                    : "border-violet-300/15"
                }`}
              >
                <div
                  className={`mb-3 h-20 rounded-xl ${theme.preview}`}
                />

                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {theme.name}
                  </span>

                  {settings.theme === theme.id && (
                    <Check
                      size={17}
                      className="text-violet-400"
                    />
                  )}
                </div>

                <p className={`mt-1 text-xs ${muted}`}>
                  {theme.description}
                </p>
              </button>
            ))}
          </div>

          <div
            className={`mt-6 flex items-center gap-3 rounded-xl p-4 text-sm ${
              isLight
                ? "bg-purple-50 text-purple-800"
                : "bg-violet-500/10 text-violet-200"
            }`}
          >
            <Sparkles size={18} />
            Your selected accent colour is Lavender.
          </div>
        </section>

        {/* Preferences */}
        <section
          className={`mb-6 rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${cardClass}`}
        >
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500/15 p-3 text-indigo-400">
              <Moon size={21} />
            </div>

            <div>
              <h2 className="font-semibold">
                Preferences
              </h2>
              <p className={`text-xs ${muted}`}>
                Adjust your journal experience
              </p>
            </div>
          </div>

          <Toggle
            label="Smooth animations"
            description="Enable transitions and movement effects"
            checked={settings.animations}
            onChange={(value) =>
              update("animations", value)
            }
          />

          <Toggle
            label="Ambient Aurora glow"
            description="Keep the soft background glow enabled"
            checked={settings.ambientGlow}
            onChange={(value) =>
              update("ambientGlow", value)
            }
          />

          <Toggle
            label="Compact cards"
            description="Use a more compact layout"
            checked={settings.compactCards}
            onChange={(value) =>
              update("compactCards", value)
            }
          />
        </section>

        {/* Reminders */}
        <section
          className={`mb-6 rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${cardClass}`}
        >
          <div className="mb-2 flex items-center gap-3">
            <div className="rounded-xl bg-amber-500/15 p-3 text-amber-400">
              <Bell size={21} />
            </div>

            <div>
              <h2 className="font-semibold">Reminders</h2>
              <p className={`text-xs ${muted}`}>
                Choose how DearDay reminds you
              </p>
            </div>
          </div>

          <Toggle
            label="Browser reminders"
            description="Allow browser notification reminders"
            checked={settings.browserReminders}
            onChange={(value) =>
              update("browserReminders", value)
            }
          />

          <Toggle
            label="In-app reminders"
            description="Show reminders inside DearDay"
            checked={settings.inAppReminders}
            onChange={(value) =>
              update("inAppReminders", value)
            }
          />

          <p className={`mt-3 text-xs ${muted}`}>
            Reminder scheduling and browser notification
            permissions will be connected separately.
          </p>
        </section>

        {/* Account */}
        <section
          className={`mb-6 rounded-3xl border p-6 transition-all duration-300 sm:p-8 ${cardClass}`}
        >
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-green-500/15 p-3 text-green-400">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2 className="font-semibold">
                Account & About
              </h2>
              <p className={`text-xs ${muted}`}>
                Your DearDay space
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 py-3">
            <Heart
              className="text-violet-400"
              size={23}
            />

            <div>
              <p className="text-sm font-semibold">
                DearDay
              </p>
              <p className={`text-xs ${muted}`}>
                Write. Reflect. Remember.
              </p>
            </div>

            <span className="ml-auto text-xs text-violet-400">
              Version 1.0
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 border-t border-violet-300/10 pt-5">
            <button
              type="button"
              onClick={resetSettings}
              className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm transition hover:bg-violet-500/10 ${inputClass}`}
            >
              <RotateCcw size={16} />
              Reset preferences
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 rounded-xl border border-red-400/20 px-4 py-3 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <LogOut size={16} />
              Log out
            </button>
          </div>

          <p className={`mt-5 text-xs ${muted}`}>
            <Mail size={13} className="mr-1 inline" />
            Your settings are stored separately for each
            account in this browser.
          </p>
        </section>

        <footer className={`py-5 text-center text-xs ${muted}`}>
          Made with 💜 for your everyday memories.
        </footer>
      </div>
    </main>
  );
}
