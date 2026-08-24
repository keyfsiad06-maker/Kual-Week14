import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useKulanStore } from '../store/useKulanStore.js'
import { useFiltersFromUrl } from '../store/useFiltersFromUrl.js'
import { filterEvents, describeFilters, countActiveFilters } from '../store/selectors.js'
import EventGrid from '../components/EventGrid.jsx'

export default function SearchPage() {
  useFiltersFromUrl()

  const events = useKulanStore((state) => state.events)
  const status = useKulanStore((state) => state.status)
  const filters = useKulanStore((state) => state.filters)
  const resetFilters = useKulanStore((state) => state.resetFilters)

  const results = useMemo(() => filterEvents(events, filters), [events, filters])
  const activeCount = countActiveFilters(filters)

  return (
    <div className="container">
      <section className="section">
        <div className="section-head">
          <h1 className="detail-title">{describeFilters(filters)}</h1>
          <Link to="/create" className="see-all">Create an event</Link>
        </div>

        <p className="result-count">
          {status === 'loading'
            ? 'Searching…'
            : `${results.length} ${results.length === 1 ? 'event' : 'events'} found`}
        </p>

        <EventGrid
          events={status === 'loading' ? undefined : results}
          empty="Nothing matched that search. Try a different word or city."
        />

        {activeCount > 0 && results.length === 0 && (
          <div className="empty-actions">
            <Link to="/events" className="btn btn-outline" onClick={resetFilters}>
              Clear filters and browse everything
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}
