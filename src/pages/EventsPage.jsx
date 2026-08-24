import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useKulanStore } from '../store/useKulanStore.js'
import { useFiltersFromUrl } from '../store/useFiltersFromUrl.js'
import { filterEvents, countActiveFilters, describeFilters } from '../store/selectors.js'
import EventGrid from '../components/EventGrid.jsx'
import { categories } from '../data.js'

const MODES = [
  { key: 'all', label: 'All' },
  { key: 'in-person', label: 'In person' },
  { key: 'online', label: 'Online' },
]

/** The Kulan Events page — entirely store-driven. */
export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  useFiltersFromUrl()

  // Subscribe to raw slices only. Running the filter inside useMemo keeps the
  // array identity stable between renders — a selector that built the array
  // inline would hand React a new snapshot every time.
  const events = useKulanStore((state) => state.events)
  const status = useKulanStore((state) => state.status)
  const filters = useKulanStore((state) => state.filters)
  const resetFilters = useKulanStore((state) => state.resetFilters)

  const visible = useMemo(() => filterEvents(events, filters), [events, filters])
  const activeCount = countActiveFilters(filters)

  function setParam(key, value) {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    setSearchParams(next)
  }

  return (
    <div className="container">
      <section className="section">
        <div className="section-head">
          <h1 className="detail-title">Kulan Events</h1>
          <Link to="/create" className="btn btn-dark">Create Event</Link>
        </div>

        <div className="filter-bar">
          {MODES.map((m) => (
            <button
              key={m.key}
              className={filters.mode === m.key ? 'chip chip--active' : 'chip'}
              onClick={() => setParam('mode', m.key === 'all' ? '' : m.key)}
            >
              {m.label}
            </button>
          ))}

          <span className="filter-divider" />

          <button
            className={filters.category === '' ? 'chip chip--active' : 'chip'}
            onClick={() => setParam('category', '')}
          >
            Any category
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              className={filters.category === c.name ? 'chip chip--active' : 'chip'}
              onClick={() => setParam('category', c.name)}
            >
              {c.emoji} {c.name}
            </button>
          ))}

          {activeCount > 0 && (
            <>
              <span className="filter-divider" />
              {/* Clearing is explicit: wipe the store AND the query string,
                  because merging from the URL no longer clears anything. */}
              <button
                className="chip chip--clear"
                onClick={() => {
                  resetFilters()
                  setSearchParams(new URLSearchParams())
                }}
              >
                Clear {activeCount} {activeCount === 1 ? 'filter' : 'filters'} ✕
              </button>
            </>
          )}
        </div>

        <p className="result-count">
          {status === 'loading'
            ? 'Loading events…'
            : `${visible.length} ${visible.length === 1 ? 'event' : 'events'} · ${describeFilters(filters)}`}
        </p>

        <EventGrid
          events={status === 'loading' ? undefined : visible}
          empty="No events match those filters yet."
        />
      </section>
    </div>
  )
}
