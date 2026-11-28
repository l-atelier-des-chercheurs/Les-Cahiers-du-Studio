import { i18n } from "@/i18n";

// Dates of a cahier's medias, shared by its views (grid, timeline).

// where a media sits in time: its date on the timeline, or when it was made
export function dateOf(media) {
  return media.date_timeline || media.$date_created;
}

export function timeOf(media) {
  const time = +new Date(dateOf(media));
  return isNaN(time) ? NaN : time;
}

// oldest first, as on the timeline; undated medias last
export function sortByDate(medias) {
  return [...medias].sort((a, b) => {
    const ta = timeOf(a);
    const tb = timeOf(b);
    if (isNaN(ta)) return isNaN(tb) ? 0 : 1;
    if (isNaN(tb)) return -1;
    return ta - tb;
  });
}

// the local day: "2026-11-18"
export function dayKey(date) {
  const d = new Date(date);
  if (isNaN(d)) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// a datetime-local field's value: its date, as ISO; "" when empty or not a
// date
export function readDateInput(value) {
  const date = new Date(value);
  return !value || isNaN(date) ? "" : date.toISOString();
}

// A date typed far from a cahier's medias is confirmed before it is saved:
// a mistyped year (25 for 2025: a repère 2000 years before the others) or
// a timeline of the conquest of Gaul. Once a media is there, the next ones
// from that time are no longer far. Far: more than FAR_YEARS before its
// first media or after its last; from today in an empty cahier. The media
// whose date changes doesn't count. Asked when saving, not at each change:
// typed one digit at a time, 2025 goes through 0002, 0020 and 0202.
const FAR_YEARS = 10;
const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;
// null when close; else { year, years, before, from_today }
export function farDate(date, medias = [], except_path = "") {
  const time = +new Date(date);
  if (!date || isNaN(time)) return null;
  const times = medias
    .filter((media) => media.$path !== except_path)
    .map(timeOf)
    .filter((t) => !isNaN(t));
  const from_today = !times.length;
  if (from_today) times.push(Date.now());
  const first = Math.min(...times);
  const last = Math.max(...times);
  const before = time < first - FAR_YEARS * YEAR_MS;
  if (!before && time <= last + FAR_YEARS * YEAR_MS) return null;
  return {
    year: new Date(time).getFullYear(),
    years: Math.round(Math.abs(time - (before ? first : last)) / YEAR_MS),
    before,
    from_today,
  };
}

// "mardi 18 novembre 2026"
export function formatDay(date) {
  const d = new Date(date);
  if (isNaN(d)) return i18n.global.t("no_date");
  return d.toLocaleDateString(i18n.global.locale.value, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// "14:32"
export function formatTime(date) {
  const d = new Date(date);
  if (isNaN(d)) return "";
  return d.toLocaleTimeString(i18n.global.locale.value, { timeStyle: "short" });
}

// a video's or sound's length, in seconds: "1:07", "1:02:05"
export function formatDuration(seconds) {
  const total = Math.round(+seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(total % 60)}` : `${m}:${pad(total % 60)}`;
}

// an author's colour, from their name ("authors/louis" → "louis"): always
// the same for a name, light as v2's (randomcolor, luminosity "light")
export function authorColor(path_to_author) {
  const name = String(path_to_author || "")
    .split("/")
    .pop();
  if (!name) return undefined;
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.codePointAt(0)) >>> 0;
  return `hsl(${hash % 360} 75% 68%)`;
}
