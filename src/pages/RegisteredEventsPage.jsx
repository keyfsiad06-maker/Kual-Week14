import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useConvexAuth } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useAuthDialog } from '../authDialogContext.js'
import EventGrid from '../components/EventGrid.jsx'

/** Events the signed-in member has registered for (their RSVPs). */
export default function RegisteredEventsPage() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { openSignIn } = useAuthDialog()
  const events = useQuery(api.events.joinedEvents)
  // Read the clock once, when the page mounts. Calling Date.now() during every
  // render would make "upcoming vs past" shift under React's feet.
  const [now] = useState(() => Date.now())

  if (isLoading) {
    return (
      <div className="container">
        <div className="page-state"><p className="empty-state">Loading…</p></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container">
        <div className="page-state">
          <h1 className="detail-title">Registered Events</h1>
          <p className="empty-state">Log in to see the events you&apos;ve joined.</p>
          <div className="empty-actions">
            <button className="btn btn-dark btn-lg" onClick={openSignIn}>Log in</button>
            <Link to="/events" className="btn btn-outline">Browse events</Link>
          </div>
        </div>
      </div>
    )
  }

  const upcoming = events?.filter((e) => e.startsAt >= now)
  const past = events?.filter((e) => e.startsAt < now)

  return (
    <div className="container">
      <section className="section">
        <div className="section-head">
          <h1 className="detail-title">Registered Events</h1>
          <Link to="/events" className="see-all">Find more events</Link>
        </div>

        <h2 className="detail-subtitle">Upcoming</h2>
        <EventGrid
          events={upcoming}
          empty="Nothing coming up. Join an event and it appears here."
        />

        {past && past.length > 0 && (
          <>
            <h2 className="detail-subtitle">Past</h2>
            <EventGrid events={past} />
          </>
        )}
      </section>
    </div>
  )
}
