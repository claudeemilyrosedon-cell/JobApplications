import { companyKey, normalizeUrl } from "./scoring.js";

// The Raleigh-Durham, Charlotte and Atlanta roles used to live outside the
// tracker (statuses under "role-scorecard-city-status", keyed "<city>-<id>"),
// and some were only saved in one browser as added roles. They are now
// built-in tracker roles numbered id + 108. This moves saved data onto them:
//   - city-tab statuses become tracker statuses
//   - added roles that are now built in are dropped, with their status,
//     applied date and job description moved to the built-in role
//   - an added role whose number a new built-in role took gets a new number
// Pure: returns the cleaned data and whether anything changed.
export const CITY_STATUS_KEY = "role-scorecard-city-status";
export const CITY_NUM_OFFSET = 108;
const FIRST_CITY_NUM = 93 + CITY_NUM_OFFSET; // only the newly built-in roles are matched

const roleKey = (r) => `${companyKey(r.company)}|${String(r.title || "").toLowerCase().trim()}`;

export function migrateTrackerData(builtIns, { customRoles = [], statusOverrides = {}, dateAppliedOverrides = {}, jobDescriptions = {}, cityStatus = {} }) {
  const overrides = { ...statusOverrides };
  const dates = { ...dateAppliedOverrides };
  const jds = { ...jobDescriptions };
  let changed = false;

  const builtNums = new Set(builtIns.map((r) => r.num));
  const byUrl = new Map();
  const byKey = new Map();
  for (const r of builtIns) {
    const u = normalizeUrl(r.url);
    if (u && !byUrl.has(u)) byUrl.set(u, r);
    if (!byKey.has(roleKey(r))) byKey.set(roleKey(r), r);
  }

  const move = (from, to) => {
    if (from === to) return;
    if (overrides[from] !== undefined) { if (overrides[to] === undefined) overrides[to] = overrides[from]; delete overrides[from]; }
    if (dates[from] !== undefined) { if (dates[to] === undefined) dates[to] = dates[from]; delete dates[from]; }
    if (jds[from] !== undefined) { if (!jds[to]) jds[to] = jds[from]; delete jds[from]; }
  };

  // 1. Added roles that are now built in, and number clashes.
  let maxNum = Math.max(0, ...builtIns.map((r) => r.num), ...customRoles.map((r) => Number(r.num) || 0));
  // Park data saved under a number a built-in role now uses, so it can't mix.
  const parked = customRoles.map((r, i) => {
    if (!builtNums.has(r.num)) return r;
    const tmp = `__parked${i}`;
    move(r.num, tmp);
    changed = true;
    return { ...r, num: tmp };
  });
  const kept = [];
  for (const r of parked) {
    const match = (r.url && byUrl.get(normalizeUrl(r.url))) || byKey.get(roleKey(r));
    if (match && match.num >= FIRST_CITY_NUM) {
      move(r.num, match.num);
      changed = true;
      continue;
    }
    if (typeof r.num !== "number" || kept.some((k) => k.num === r.num)) {
      const num = ++maxNum;
      move(r.num, num);
      kept.push({ ...r, num });
      changed = true;
      continue;
    }
    kept.push(r);
  }

  // 2. City-tab statuses → tracker statuses.
  for (const [key, status] of Object.entries(cityStatus || {})) {
    const id = Number(String(key).split("-").pop());
    const num = id + CITY_NUM_OFFSET;
    if (!id || !builtNums.has(num)) continue;
    if (status && status !== "unapplied" && overrides[num] === undefined) overrides[num] = status;
    changed = true;
  }

  return { changed, customRoles: kept, statusOverrides: overrides, dateAppliedOverrides: dates, jobDescriptions: jds };
}
