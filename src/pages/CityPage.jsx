import { useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useKulanStore } from '../store/useKulanStore.js'
import { useFiltersFromUrl } from '../store/useFiltersFromUrl.js'
import { filterEvents } from '../store/selectors.js'
import EventGrid from '../components/EventGrid.jsx'

export default function CityPage() {
  // The city name was percent-encoded into the path ("Saint%20Paul%2C%20MN"),
  // so it has to be decoded before it can be matched against stored values.
  const { city: raw } = useParams()
  const city = decodeURIComponent(raw ?? '')

  // This route implies a city filter that isn't in the query string, so it goes
  // in as a default.
  useFiltersFromUrl(useMemo(() => ({ city }), [city]))

  const events = useKulanStore((state) => state.events)
  const status = useKulanStore((state) => state.status)
  const filters = useKulanStore((state) => state.filters)

  const visible = useMemo(() => filterEvents(events, filters), [events, filters])

  return (
    <div className="container">
      <section className="section">
        <div className="section-head">
          <h1 className="detail-title">Events in {city}</h1>
          <Link to="/events" className="see-all">All events</Link>
        </div>

        <EventGrid
          events={status === 'loading' ? undefined : visible}
          empty={`No events in ${city} yet — yours could be the first.`}
        />

        <div className="empty-actions">
          <Link to="/create" className="btn btn-dark">Create an event here</Link>
        </div>
      </section>
    </div>
  )
}
