
const LEGACY_STORAGE_KEY = "dearday_usage_time";
const MIGRATION_KEY = "dearday_usage_time_migrated";

type UsageData = {
  totalSeconds: number;
};

type SessionData = {
  lastActiveAt: number;
};

function getCurrentUserId(): string | null {
  try {
    const user = JSON.parse(
      localStorage.getItem("dearday_user") || "null"
    );

    return user?.id ? String(user.id) : null;
  } catch {
    return null;
  }
}

function getUsageKey(userId: string): string {
  return `dearday_usage_time_user_${userId}`;
}

function getSessionKey(userId: string): string {
  return `dearday_usage_session_user_${userId}`;
}

// Migrate old shared time to the first account that opens
// this upgraded tracker.
function migrateLegacyUsage(userId: string) {
  if (localStorage.getItem(MIGRATION_KEY)) return;

  const oldUsage = localStorage.getItem(LEGACY_STORAGE_KEY);
  const newKey = getUsageKey(userId);

  if (oldUsage && !localStorage.getItem(newKey)) {
    localStorage.setItem(newKey, oldUsage);
  }

  localStorage.setItem(MIGRATION_KEY, "true");
}

function getUsageData(): UsageData {
  try {
    const userId = getCurrentUserId();

    if (!userId) return { totalSeconds: 0 };

    migrateLegacyUsage(userId);

    const saved = localStorage.getItem(getUsageKey(userId));

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        totalSeconds: Math.max(
          0,
          Number(parsed.totalSeconds) || 0
        ),
      };
    }
  } catch {
    console.error("Could not load usage time.");
  }

  return { totalSeconds: 0 };
}

function saveUsageData(data: UsageData) {
  const userId = getCurrentUserId();

  if (!userId) return;

  localStorage.setItem(
    getUsageKey(userId),
    JSON.stringify(data)
  );
}

function getSession(): SessionData | null {
  try {
    const userId = getCurrentUserId();

    if (!userId) return null;

    const saved = sessionStorage.getItem(
      getSessionKey(userId)
    );

    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function saveSession(session: SessionData) {
  const userId = getCurrentUserId();

  if (!userId) return;

  sessionStorage.setItem(
    getSessionKey(userId),
    JSON.stringify(session)
  );
}

function addElapsedTime() {
  if (document.visibilityState !== "visible") return;

  const session = getSession();

  if (!session) return;

  const now = Date.now();

  const elapsed = Math.max(
    0,
    Math.floor((now - session.lastActiveAt) / 1000)
  );

  if (elapsed > 0) {
    const usage = getUsageData();

    // Avoid unusually large time jumps.
    usage.totalSeconds += Math.min(elapsed, 10);

    saveUsageData(usage);
  }

  saveSession({ lastActiveAt: now });
}

export function startUsageTracking() {
  if (typeof window === "undefined") return;

  const userId = getCurrentUserId();

  if (!userId) return;

  // Make sure the account has its own usage record.
  getUsageData();

  if (!getSession()) {
    saveSession({ lastActiveAt: Date.now() });
  }

  const handleVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      const session = getSession();

      if (session) {
        const now = Date.now();

        const elapsed = Math.max(
          0,
          Math.floor((now - session.lastActiveAt) / 1000)
        );

        const usage = getUsageData();

        usage.totalSeconds += Math.min(elapsed, 10);

        saveUsageData(usage);
        saveSession({ lastActiveAt: now });
      }
    } else {
      saveSession({ lastActiveAt: Date.now() });
    }
  };

  const handlePageHide = () => {
    const session = getSession();

    if (!session) return;

    const now = Date.now();

    const elapsed = Math.max(
      0,
      Math.floor((now - session.lastActiveAt) / 1000)
    );

    const usage = getUsageData();

    usage.totalSeconds += Math.min(elapsed, 10);

    saveUsageData(usage);
    saveSession({ lastActiveAt: now });
  };

  const interval = window.setInterval(() => {
    addElapsedTime();
  }, 1000);

  document.addEventListener(
    "visibilitychange",
    handleVisibilityChange
  );

  window.addEventListener("pagehide", handlePageHide);

  return () => {
    window.clearInterval(interval);

    document.removeEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    window.removeEventListener("pagehide", handlePageHide);

    addElapsedTime();
  };
}

export function getUsageSeconds(): number {
  const usage = getUsageData();
  const session = getSession();

  if (
    !session ||
    typeof document === "undefined" ||
    document.visibilityState !== "visible"
  ) {
    return usage.totalSeconds;
  }

  const elapsed = Math.max(
    0,
    Math.floor((Date.now() - session.lastActiveAt) / 1000)
  );

  return usage.totalSeconds + Math.min(elapsed, 10);
}

export function formatUsageTime(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));

  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  if (minutes > 0) {
    return `${minutes}m`;
  }

  return `${remainingSeconds}s`;
}
