/**
 * Derivation helpers for the Kulan store.
 *
 * These are plain functions, not hooks, and they're deliberately NOT passed
 * straight to `useKulanStore(...)`. A selector that builds a new array on every
 * call gives React a different snapshot each render, which Zustand v5 flags as
 * an unstable snapshot and can spin into a render loop.
 *
 * So components subscribe to the raw slices — `events`, `filters` — and run
 * these helpers inside a `useMemo`. Same result, stable identity, and every
 * helper here is a pure function that a test can call directly.
 */

/** Does this event match the current search text? Title, org and city are searched. */
export function matchesQuery(event, query) {
  const term = query.trim().toLowerCase()
  if (term === '') return true

  // Every word has to appear somewhere, so "yoga park" finds
  // "Beginners Yoga in the Park" but not an unrelated yoga event.
  const haystack = [event.title, event.org, event.city, event.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  return term.split(/\s+/).every((word) => haystack.includes(word))
}

export function matchesCity(event, city) {
  const wanted = city.trim().toLowerCase()
  if (wanted === '') return true
  return (event.city ?? '').toLowerCase().includes(wanted)
}

export function matchesCategory(event, category) {
  if (category.trim() === '') return true
  return event.category === category
}

export function matchesMode(event, mode) {
  if (mode === 'online') return event.online === true
  if (mode === 'in-person') return event.online === false
  return true
}

/**
 * The one filter pipeline the whole site shares. Results come back sorted by
 * start time so the soonest event is always first.
 */
export function filterEvents(events, filters = {}) {
  const { query = '', city = '', category = '', mode = 'all' } = filters

  return events
    .filter(
      (event) =>
        matchesQuery(event, query) &&
        matchesCity(event, city) &&
        matchesCategory(event, category) &&
        matchesMode(event, mode),
    )
    .sort((a, b) => a.startsAt - b.startsAt)
}

/** The event the detail page is showing, or null if it isn't loaded yet. */
export function selectSelectedEvent(state) {
  if (!state.selectedEventId) return null
  return state.events.find((event) => event._id === state.selectedEventId) ?? null
}

/** How many filters are doing something — drives the "Clear filters" button. */
export function countActiveFilters(filters = {}) {
  const { query = '', city = '', category = '', mode = 'all' } = filters
  let count = 0
  if (query.trim()) count++
  if (city.trim()) count++
  if (category.trim()) count++
  if (mode !== 'all') count++
  return count
}

/** A short human summary of the current filters, for page headings. */
export function describeFilters(filters = {}) {
  const { query = '', city = '', category = '', mode = 'all' } = filters
  const parts = []
  if (query.trim()) parts.push(`“${query.trim()}”`)
  if (category.trim()) parts.push(category)
  if (city.trim()) parts.push(`in ${city.trim()}`)
  if (mode === 'online') parts.push('online only')
  if (mode === 'in-person') parts.push('in person only')
  return parts.length > 0 ? parts.join(' · ') : 'All events'
}

/** Cities present in the loaded events, most events first. */
export function selectCityOptions(events) {
  const counts = new Map()
  for (const event of events) {
    if (!event.city) continue
    counts.set(event.city, (counts.get(event.city) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city))
}
