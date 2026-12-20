/**
 * Persistent Client Auth & Saved 1930 Complaint Drafts Store.
 * - Remembers logged-in users across browser restarts in localStorage so
 *   returning signed-in users never see the guest scroll-bottom prompt.
 * - Auto-fills [YOUR FULL NAME], [YOUR 10-DIGIT MOBILE NUMBER], and [YOUR CITY, STATE]
 *   inside 1930 cybercrime complaint drafts and saves edited drafts per user.
 */

const USERS_DB_KEY = "satark-users-db-v1";
const SESSION_USER_KEY = "satark-current-user-v1";
const GUEST_DETAILS_KEY = "satark-guest-complainant-v1";
const SAVED_DRAFTS_KEY = "satark-saved-drafts-v1";
const GUEST_PROMPT_SESSION_KEY = "satark-guest-bottom-prompt-seen-v1";
const AUTH_EVENT = "satark-auth-changed";

function emitAuthChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}

export function subscribeAuthChange(callback) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback(getCurrentUser());
  window.addEventListener(AUTH_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(AUTH_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

function getUsersDb() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_DB_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getCurrentUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function signUpUser({ fullName, email, password, phone = "", cityState = "" }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanName = (fullName || "").trim();

  if (!cleanName) {
    throw new Error("Please enter your full name for complaint drafts.");
  }
  if (!cleanEmail || !cleanEmail.includes("@")) {
    throw new Error("Please enter a valid email address.");
  }
  if (!password || password.length < 4) {
    throw new Error("Password must be at least 4 characters.");
  }

  const users = getUsersDb();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new Error("An account with this email already exists. Please log in.");
  }

  const newUser = {
    id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fullName: cleanName,
    email: cleanEmail,
    phone: (phone || "").trim(),
    cityState: (cityState || "").trim(),
    password,
    createdAt: new Date().toISOString(),
  };

  window.localStorage.setItem(USERS_DB_KEY, JSON.stringify([newUser, ...users]));

  const sessionUser = {
    id: newUser.id,
    fullName: newUser.fullName,
    email: newUser.email,
    phone: newUser.phone,
    cityState: newUser.cityState,
  };
  window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(sessionUser));
  emitAuthChange();
  return sessionUser;
}

export function loginUser({ email, password }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error("Please enter both email and password.");
  }

  const users = getUsersDb();
  const matched = users.find(
    (u) => u.email === cleanEmail && u.password === password
  );

  if (!matched) {
    throw new Error("Invalid email or password. New here? Switch to Sign Up.");
  }

  const sessionUser = {
    id: matched.id,
    fullName: matched.fullName,
    email: matched.email,
    phone: matched.phone || "",
    cityState: matched.cityState || "",
  };
  window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(sessionUser));
  emitAuthChange();
  return sessionUser;
}

export function loginQuickDemoCitizen() {
  const demoEmail = "arjun.mehta@satark.in";
  const users = getUsersDb();
  let existing = users.find((u) => u.email === demoEmail);

  if (!existing) {
    existing = {
      id: "usr-demo-citizen",
      fullName: "Arjun Mehta",
      email: demoEmail,
      phone: "+91 98201 44120",
      cityState: "Pune, Maharashtra",
      password: "demo",
      createdAt: new Date().toISOString(),
    };
    window.localStorage.setItem(USERS_DB_KEY, JSON.stringify([existing, ...users]));
  }

  const sessionUser = {
    id: existing.id,
    fullName: existing.fullName,
    email: existing.email,
    phone: existing.phone,
    cityState: existing.cityState,
  };
  window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(sessionUser));
  emitAuthChange();
  return sessionUser;
}

export function logoutUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_USER_KEY);
  emitAuthChange();
}

export function hasSeenGuestBottomPrompt() {
  if (typeof window === "undefined") return true;
  if (getCurrentUser()) return true;
  try {
    return window.sessionStorage.getItem(GUEST_PROMPT_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function markGuestBottomPromptSeen() {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(GUEST_PROMPT_SESSION_KEY, "1");
  } catch {
    // ignore storage restrictions
  }
}

/**
 * Returns complainant details from either the logged-in user or previously saved guest info.
 */
export function getComplainantDetails() {
  const user = getCurrentUser();
  if (user) return user;
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(GUEST_DETAILS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Updates complainant details on the signed-in user profile (and DB) or guest storage.
 */
export function saveComplainantDetails({
  fullName = "",
  email = "",
  phone = "",
  cityState = "",
}) {
  if (typeof window === "undefined") return null;
  const clean = {
    fullName: fullName.trim(),
    email: email.trim(),
    phone: phone.trim(),
    cityState: cityState.trim(),
  };

  const user = getCurrentUser();
  if (user) {
    const updatedUser = {
      ...user,
      fullName: clean.fullName || user.fullName,
      email: clean.email || user.email,
      phone: clean.phone || user.phone || "",
      cityState: clean.cityState || user.cityState || "",
    };
    window.localStorage.setItem(SESSION_USER_KEY, JSON.stringify(updatedUser));

    const users = getUsersDb().map((u) =>
      u.id === user.id ? { ...u, ...updatedUser } : u
    );
    window.localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
    emitAuthChange();
    return updatedUser;
  }

  window.localStorage.setItem(GUEST_DETAILS_KEY, JSON.stringify(clean));
  emitAuthChange();
  return clean;
}

/**
 * Returns which required complainant fields are missing for drafting / mailing.
 */
export function getMissingComplainantFields(details = null) {
  const d = details || {};
  const missing = [];
  if (!d.fullName?.trim()) missing.push("fullName");
  if (!d.phone?.trim()) missing.push("phone");
  if (!d.email?.trim()) missing.push("email");
  if (!d.cityState?.trim()) missing.push("cityState");
  return missing;
}

/**
 * Replaces template placeholders in 1930 complaint drafts with complainant details.
 */
export function personalizeComplaintDraft(draftText = "", user = null) {
  if (!draftText || !user) return draftText;
  let out = draftText;

  if (user.fullName) {
    out = out
      .replace(/\[YOUR FULL NAME\]/gi, user.fullName)
      .replace(/\[YOUR SIGNATURE \/ NAME\]/gi, user.fullName)
      .replace(/\[YOUR NAME\]/gi, user.fullName);
  }
  if (user.phone) {
    out = out
      .replace(/\[YOUR 10-DIGIT MOBILE NUMBER\]/gi, user.phone)
      .replace(/\[YOUR MOBILE NUMBER\]/gi, user.phone)
      .replace(/\[YOUR PHONE(?: NUMBER)?\]/gi, user.phone);
  }
  if (user.cityState) {
    out = out
      .replace(/\[YOUR CITY, STATE\]/gi, user.cityState)
      .replace(/\[YOUR CITY \/ STATE\]/gi, user.cityState);
  }
  if (user.email) {
    if (/\[YOUR EMAIL(?: ADDRESS)?\]/gi.test(out)) {
      out = out.replace(/\[YOUR EMAIL(?: ADDRESS)?\]/gi, user.email);
    } else if (!out.toLowerCase().includes(user.email.toLowerCase())) {
      // Insert Email line neatly under Mobile Number line in Complainant Details
      const mobileLineRegex = /(^\s*-\s*Mobile Number:.*$)/m;
      if (mobileLineRegex.test(out)) {
        out = out.replace(mobileLineRegex, `$1\n   - Email Address: ${user.email}`);
      }
    }
  }
  return out;
}

export function getSavedDrafts(userId = null) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_DRAFTS_KEY);
    const all = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(all)) return [];
    if (!userId) return all;
    return all.filter((d) => d.userId === userId);
  } catch {
    return [];
  }
}

export function saveComplaintDraft({
  userId,
  scamType = "Cyber Fraud Incident",
  riskLevel = "HIGH RISK SCAM",
  riskScore = 90,
  draftText = "",
}) {
  if (typeof window === "undefined" || !userId || !draftText.trim()) return [];
  try {
    const raw = window.localStorage.getItem(SAVED_DRAFTS_KEY);
    const all = Array.isArray(raw ? JSON.parse(raw) : [])
      ? JSON.parse(raw || "[]")
      : [];
    const now = new Date();
    const item = {
      id: `draft-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      scamType,
      riskLevel,
      riskScore,
      draftText,
      savedAtISO: now.toISOString(),
      savedAtIST:
        now.toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
          day: "numeric",
          month: "short",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }) + " IST",
    };

    const updated = [item, ...all].slice(0, 30);
    window.localStorage.setItem(SAVED_DRAFTS_KEY, JSON.stringify(updated));
    emitAuthChange();
    return updated.filter((d) => d.userId === userId);
  } catch {
    return getSavedDrafts(userId);
  }
}

export function deleteSavedDraft(draftId, userId = null) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_DRAFTS_KEY);
    const all = raw ? JSON.parse(raw) : [];
    const updated = (Array.isArray(all) ? all : []).filter(
      (d) => d.id !== draftId
    );
    window.localStorage.setItem(SAVED_DRAFTS_KEY, JSON.stringify(updated));
    emitAuthChange();
    return userId ? updated.filter((d) => d.userId === userId) : updated;
  } catch {
    return getSavedDrafts(userId);
  }
}
