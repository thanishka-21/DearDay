export type JournalEntry = {
  id: string;
  title: string;
  content: string;
  mood: string;
  date: string;
  updatedAt: string;
  favorite: boolean;
};

const LEGACY_STORAGE_KEY = "dearday_journal_entries";
const MIGRATION_KEY = "dearday_journal_entries_migrated";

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

function getUserStorageKey(userId: string): string {
  return `dearday_journal_entries_user_${userId}`;
}

function getStorageKey(): string | null {
  const userId = getCurrentUserId();

  if (!userId) return null;

  return getUserStorageKey(userId);
}

export function getEntries(): JournalEntry[] {
  try {
    const storageKey = getStorageKey();

    if (!storageKey) return [];

    let saved = localStorage.getItem(storageKey);

    // Migrate old journal entries to the first account that signs in.
    if (!localStorage.getItem(MIGRATION_KEY)) {
      if (!saved) {
        const oldEntries = localStorage.getItem(
          LEGACY_STORAGE_KEY
        );

        if (oldEntries) {
          localStorage.setItem(storageKey, oldEntries);
          saved = oldEntries;
        }
      }

      localStorage.setItem(MIGRATION_KEY, "true");
    }

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.error("Unable to load journal entries.");
    return [];
  }
}

export function saveEntries(entries: JournalEntry[]): void {
  try {
    const storageKey = getStorageKey();

    if (!storageKey) {
      throw new Error("Please log in before saving journal entries.");
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(entries)
    );
  } catch {
    console.error("Unable to save journal entries.");
    throw new Error("Journal could not be saved.");
  }
}

export function createEntry(
  title: string,
  content: string,
  mood: string
): JournalEntry {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    content: content.trim(),
    mood,
    date: now,
    updatedAt: now,
    favorite: false,
  };
}

export function updateEntry(
  entries: JournalEntry[],
  id: string,
  updates: Partial<JournalEntry>
): JournalEntry[] {
  return entries.map((entry) =>
    entry.id === id
      ? {
          ...entry,
          ...updates,
          id: entry.id,
          updatedAt: new Date().toISOString(),
        }
      : entry
  );
}

export function deleteEntry(
  entries: JournalEntry[],
  id: string
): JournalEntry[] {
  return entries.filter((entry) => entry.id !== id);
}