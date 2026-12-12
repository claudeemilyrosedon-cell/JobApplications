import { remote } from "./runtime.js";

const PROFILE_KEY = "role-scorecard-profile";
const CUSTOM_ROLES_KEY = "role-scorecard-custom-roles";
const STATUS_OVERRIDES_KEY = "role-scorecard-status-overrides";
const JOB_DESCRIPTIONS_KEY = "role-scorecard-job-descriptions";
const DATE_APPLIED_OVERRIDES_KEY = "role-scorecard-date-applied";

const EMPTY_PROFILE = { context: "", resumes: [] };

// ---- Change signal ----
// Fired after roles, statuses or applied dates are saved so every view (Home,
// LA, Raleigh-Durham, Charlotte, Atlanta) re-ranks its Top 5 right away.
// Deferred so saves made inside a React state update don't trigger a render
// of another component mid-render; several saves in a row fire once.
const CHANGE_EVENT = "tracker-changed";
const WATCHED_KEYS = new Set([CUSTOM_ROLES_KEY, STATUS_OVERRIDES_KEY, DATE_APPLIED_OVERRIDES_KEY, "role-scorecard-city-status"]);
let changeTimer = null;

export function notifyTrackerChange() {
  if (typeof window === "undefined") return;
  clearTimeout(changeTimer);
  changeTimer = setTimeout(() => window.dispatchEvent(new Event(CHANGE_EVENT)), 0);
}

// Calls fn on every change here, and when another browser tab saves.
// Returns an unsubscribe function.
export function onTrackerChange(fn) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e) => { if (!e.key || WATCHED_KEYS.has(e.key)) fn(); };
  window.addEventListener(CHANGE_EVENT, fn);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, fn);
    window.removeEventListener("storage", onStorage);
  };
}

// Copies tracker data loaded from the Claude artifact's durable storage into
// localStorage, so the city tabs (which read localStorage) see the same roles.
export function mirrorToLocal({ customRoles, statusOverrides, dateAppliedOverrides } = {}) {
  try {
    if (customRoles) localStorage.setItem(CUSTOM_ROLES_KEY, JSON.stringify(customRoles));
    if (statusOverrides) localStorage.setItem(STATUS_OVERRIDES_KEY, JSON.stringify(statusOverrides));
    if (dateAppliedOverrides) localStorage.setItem(DATE_APPLIED_OVERRIDES_KEY, JSON.stringify(dateAppliedOverrides));
  } catch { /* ignore */ }
  notifyTrackerChange();
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return EMPTY_PROFILE;
    const parsed = JSON.parse(raw);
    return { context: parsed.context || "", resumes: Array.isArray(parsed.resumes) ? parsed.resumes : [] };
  } catch {
    return EMPTY_PROFILE;
  }
}

export function saveProfile(profile) {
  try {
    remote.saveProfile(profile);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error("Failed to save profile", err);
  }
}

export function loadCustomRoles() {
  try {
    const raw = localStorage.getItem(CUSTOM_ROLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomRoles(roles) {
  try {
    remote.saveCustomRoles(roles);
    localStorage.setItem(CUSTOM_ROLES_KEY, JSON.stringify(roles));
    notifyTrackerChange();
  } catch (err) {
    console.error("Failed to save custom roles", err);
  }
}

export function loadStatusOverrides() {
  try {
    const raw = localStorage.getItem(STATUS_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveStatusOverrides(overrides) {
  try {
    remote.saveStatusOverrides(overrides);
    localStorage.setItem(STATUS_OVERRIDES_KEY, JSON.stringify(overrides));
    notifyTrackerChange();
  } catch (err) {
    console.error("Failed to save status overrides", err);
  }
}

export function loadJobDescriptions() {
  try {
    const raw = localStorage.getItem(JOB_DESCRIPTIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveJobDescriptions(jobDescriptions) {
  try {
    remote.saveJobDescriptions(jobDescriptions);
    localStorage.setItem(JOB_DESCRIPTIONS_KEY, JSON.stringify(jobDescriptions));
  } catch (err) {
    console.error("Failed to save job descriptions", err);
  }
}

export function loadDateAppliedOverrides() {
  try {
    const raw = localStorage.getItem(DATE_APPLIED_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveDateAppliedOverrides(overrides) {
  try {
    remote.saveDateApplied(overrides);
    localStorage.setItem(DATE_APPLIED_OVERRIDES_KEY, JSON.stringify(overrides));
    notifyTrackerChange();
  } catch (err) {
    console.error("Failed to save date applied overrides", err);
  }
}

// One-time move of saved data onto the built-in city roles (see migrate.js).
// Runs on this browser's saved data before the app first renders.
export function runLocalMigration(builtIns, migrate, cityStatusKey) {
  try {
    let cityStatus = {};
    try { cityStatus = JSON.parse(localStorage.getItem(cityStatusKey) || "{}") || {}; } catch { /* ignore */ }
    const result = migrate(builtIns, {
      customRoles: loadCustomRoles(),
      statusOverrides: loadStatusOverrides(),
      dateAppliedOverrides: loadDateAppliedOverrides(),
      jobDescriptions: loadJobDescriptions(),
      cityStatus,
    });
    if (!result.changed) return;
    localStorage.setItem(CUSTOM_ROLES_KEY, JSON.stringify(result.customRoles));
    localStorage.setItem(STATUS_OVERRIDES_KEY, JSON.stringify(result.statusOverrides));
    localStorage.setItem(DATE_APPLIED_OVERRIDES_KEY, JSON.stringify(result.dateAppliedOverrides));
    localStorage.setItem(JOB_DESCRIPTIONS_KEY, JSON.stringify(result.jobDescriptions));
    localStorage.removeItem(cityStatusKey);
  } catch (err) {
    console.error("Tracker migration failed", err);
  }
}
