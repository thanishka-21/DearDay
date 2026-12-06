
import type { JournalEntry } from "./journalStorage";

const API_URL = "https://dearday-production.up.railway.app/api/journal";

function getHeaders() {
  const token = localStorage.getItem("dearday_token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

async function checkResponse(response: Response) {
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Journal request failed.");
  }

  return data;
}

export async function fetchJournalEntries(): Promise<JournalEntry[]> {
  const response = await fetch(API_URL, {
    headers: getHeaders(),
  });

  const data = await checkResponse(response);
  return data.entries || [];
}

export async function createJournalEntry(entry: JournalEntry) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(entry),
  });

  return checkResponse(response);
}

export async function updateJournalEntry(
  id: string,
  updates: Partial<JournalEntry>
) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });

  return checkResponse(response);
}

export async function deleteJournalEntry(id: string) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

  return checkResponse(response);
}
