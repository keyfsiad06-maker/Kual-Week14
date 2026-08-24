import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useKulanStore } from '../store/useKulanStore.js'
import { filterEvents } from '../store/selectors.js'
import EventGrid from './EventGrid.jsx'

export default function EventsNear() {
  // No query of its own — EventsSync already loaded these into the store.
  const events = useKulanStore((state) => state.events)
  const status = useKulanStore((state) => state.status)
  const seed = useMutation(api.seed.demoEvents)

  const nearby = useMemo(
    () => filterEvents(events, { mode: 'in-person' }).slice(0, 8),
    [events],
  )

  return (
    <section className="section">
      <div className="section-head">
        <h2 className="section-title">
          Events near <span className="accent">you</span>
        </h2>
        <Link to="/events?mode=in-person" className="see-all">See all events</Link>
      </div>

      <EventGrid
        events={status === 'loading' ? undefined : nearby}
        empty="No in-person events yet — be the first to create one."
      />

      {status === 'ready' && nearby.length === 0 && (
        <div className="empty-actions">
          <Link to="/create" className="btn btn-dark">Create an event</Link>
          <button className="btn btn-outline" onClick={() => seed({})}>
            Load demo events
          </button>
        </div>
      )}
    </section>
  )
}
