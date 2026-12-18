// A cahier's medias filtered by author, keyword and type (FilterPanel.vue,
// CahierView.vue). The filter lives in the URL, to be shared and to survive
// a reload: ?auteur=delia&auteur=louis&mot=répétition&type=video
//
// Within a section, the values add up (Delia OR Louis); between sections,
// they narrow down (Delia AND "répétition"). Markers are always kept: they
// give the timeline its structure.

// section → query parameter
export const SECTIONS = { authors: "auteur", keywords: "mot", types: "type" };

const asList = (value) =>
  value === undefined || value === null || value === ""
    ? []
    : (Array.isArray(value) ? value : [value]).map(String).filter(Boolean);

// { authors: [], keywords: [], types: [] } from the route's query
export function filterFromQuery(query = {}) {
  return Object.fromEntries(
    Object.entries(SECTIONS).map(([section, param]) => [
      section,
      asList(query[param]),
    ])
  );
}

// the route's query with this filter, the other parameters (vue…) kept
export function queryWithFilter(query = {}, filter) {
  const next = { ...query };
  for (const [section, param] of Object.entries(SECTIONS)) {
    const values = filter[section] ?? [];
    if (values.length) next[param] = values.length === 1 ? values[0] : values;
    else delete next[param];
  }
  return next;
}

export function isFilterActive(filter) {
  return Object.values(filter).some((values) => values.length);
}

export const isMarker = (media) => media.$type === "marker";

// what a media is filed under, in each section. Authors by their account's
// slug ("authors/delia" → "delia"), or the name given without an account
// ($credits, in a cahier open to all)
export function valuesOf(media, section) {
  if (section === "authors") {
    const accounts = Array.isArray(media.$authors)
      ? media.$authors.map((p) => String(p).split("/").pop())
      : [];
    if (accounts.length) return accounts;
    return media.$credits ? [String(media.$credits)] : [];
  }
  if (section === "keywords")
    return Array.isArray(media.keywords) ? media.keywords.map(String) : [];
  if (section === "types") return media.$type ? [String(media.$type)] : [];
  return [];
}

function matchesSection(media, section, values) {
  if (!values.length) return true;
  return valuesOf(media, section).some((v) => values.includes(v));
}

// every section but `except`
function matchesAll(media, filter, except) {
  return Object.keys(SECTIONS).every(
    (section) =>
      section === except || matchesSection(media, section, filter[section])
  );
}

export function filterMedias(medias, filter) {
  if (!isFilterActive(filter)) return medias;
  return medias.filter((m) => isMarker(m) || matchesAll(m, filter));
}

// for each section, every value with how many medias it would show, given
// the other sections' choices (a choice in a section doesn't change its own
// counts): { authors: [{ value, count }], … }, the most used first. Values
// chosen but no longer in the cahier stay, with 0, so they can be unticked
export function facets(medias, filter) {
  const result = {};
  for (const section of Object.keys(SECTIONS)) {
    const counts = new Map();
    for (const media of medias) {
      if (isMarker(media) || !matchesAll(media, filter, section)) continue;
      for (const value of new Set(valuesOf(media, section)))
        counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    for (const value of filter[section] ?? [])
      if (!counts.has(value)) counts.set(value, 0);
    // values present in the cahier but hidden by the other sections: 0
    for (const media of medias) {
      if (isMarker(media)) continue;
      for (const value of valuesOf(media, section))
        if (!counts.has(value)) counts.set(value, 0);
    }
    result[section] = [...counts]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
  }
  return result;
}
