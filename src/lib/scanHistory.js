/**
 * Persistent Recent Scan History utility (localStorage-backed).
 * Stores redacted snippets & tiny image thumbnails only—never raw unredacted PII
 * or multi-megabyte base64 media payloads.
 */

const STORAGE_KEY = "satark-scan-history-v1";
const MAX_HISTORY_ITEMS = 15;
const HISTORY_EVENT = "satark-history-updated";

export function getScanHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function broadcastUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(HISTORY_EVENT));
  }
}

export function subscribeScanHistory(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback(getScanHistory());
  window.addEventListener(HISTORY_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(HISTORY_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

/**
 * Generates a tiny 96px thumbnail dataURL for image scans so history entries
 * show a visual preview while keeping localStorage under a few KB.
 */
export async function createTinyThumbnail(dataUrl) {
  if (typeof window === "undefined" || !dataUrl) return null;
  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 96;
          const scale = Math.min(maxDim / img.width, maxDim / img.height, 1);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.65));
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    } catch {
      resolve(null);
    }
  });
}

export function saveScanToHistory(entry) {
  if (typeof window === "undefined") return [];
  try {
    const current = getScanHistory();
    const now = new Date();
    const item = {
      id: `scan-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
      timestampISO: now.toISOString(),
      timestampIST:
        now.toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }) + " IST",
      inputType: entry.inputType || "text",
      title: entry.title || "",
      fileName: entry.fileName || "",
      thumbnail: entry.thumbnail || null,
      snippet: (entry.snippet || "").slice(0, 260),
      language: entry.language || "English",
      privacyMode: Boolean(entry.privacyMode),
      redactionCount: Number(entry.redactionCount) || 0,
      durationMs: Number(entry.durationMs) || 0,
      result: entry.result,
    };

    const updated = [item, ...current].slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    broadcastUpdate();
    return updated;
  } catch {
    return getScanHistory();
  }
}

export function deleteScanFromHistory(id) {
  if (typeof window === "undefined") return [];
  try {
    const updated = getScanHistory().filter((item) => item.id !== id);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    broadcastUpdate();
    return updated;
  } catch {
    return getScanHistory();
  }
}

export function clearScanHistory() {
  if (typeof window === "undefined") return [];
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    broadcastUpdate();
    return [];
  } catch {
    return [];
  }
}
