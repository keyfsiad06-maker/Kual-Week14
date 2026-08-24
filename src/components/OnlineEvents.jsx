import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useKulanStore } from '../store/useKulanStore.js'
import { filterEvents } from '../store/selectors.js'
import EventGrid from './EventGrid.jsx'

export default function OnlineEvents() {
  const events = useKulanStore((state) => state.events)
  const status = useKulanStore((state) => state.status)

  const online = useMemo(
    () => filterEvents(events, { mode: 'online' }).slice(0, 4),
    [events],
  )

  return (
    <section className="section">
      <div className="section-head">
        <h2 className="section-title">Upcoming online events</h2>
        <Link to="/events?mode=online" className="see-all">See all online events</Link>
      </div>
      <EventGrid
        events={status === 'loading' ? undefined : online}
        empty="No online events yet — create one and it shows up here."
      />
    </section>
  )
}
