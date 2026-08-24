import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useConvexAuth } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useAuthDialog } from '../authDialogContext.js'
import AttendeeList from '../components/AttendeeList.jsx'
import Photo from '../components/Photo.jsx'

/**
 * Events the signed-in member is HOSTING, each with its registration list.
 * Events they merely joined live on /registered instead.
 */
export default function MyEventsPage() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { openSignIn } = useAuthDialog()
  const events = useQuery(api.events.myEventsWithAttendees)
  const [expanded, setExpanded] = useState(null)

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
          <h1 className="detail-title">My Events</h1>
          <p className="empty-state">Log in to see the events you&apos;re hosting.</p>
          <div className="empty-actions">
            <button className="btn btn-dark btn-lg" onClick={openSignIn}>Log in</button>
            <Link to="/events" className="btn btn-outline">Browse events</Link>
          </div>
        </div>
      </div>
    )
  }

  const totalRegistrations =
    events?.reduce((sum, e) => sum + e.attendees.length, 0) ?? 0

  return (
    <div className="container">
      <section className="section">
        <div className="section-head">
          <h1 className="detail-title">My Events</h1>
          <Link to="/create" className="btn btn-dark">Create Event</Link>
        </div>

        {events && events.length > 0 && (
          <p className="result-count">
            Hosting {events.length} {events.length === 1 ? 'event' : 'events'} ·{' '}
            {totalRegistrations} total {totalRegistrations === 1 ? 'registration' : 'registrations'}
          </p>
        )}

        {events === undefined && <p className="empty-state">Loading your events…</p>}

        {events?.length === 0 && (
          <div className="page-state">
            <p className="empty-state">
              You haven&apos;t created any events yet. Your first one takes about a minute.
            </p>
            <div className="empty-actions">
              <Link to="/create" className="btn btn-dark btn-lg">Create your first event</Link>
            </div>
          </div>
        )}

        <div className="host-list">
          {events?.map((event) => {
            const isOpen = expanded === event._id
            return (
              <article key={event._id} className="host-row">
                <div
                  className="host-thumb"
                  style={{ background: event.grad }}
                >
                  <span className="host-thumb-emoji">{event.emoji}</span>
                  <Photo src={event.img} alt={event.title} className="host-img" />
                </div>

                <div className="host-body">
                  <Link to={`/events/${event._id}`} className="host-title">
                    {event.title}
                  </Link>
                  <p className="host-meta">
                    {event.date} · {event.online ? '💻 Online' : `📍 ${event.city}`}
                  </p>
                  <p className="host-meta">
                    <strong>{event.attendees.length}</strong>{' '}
                    {event.attendees.length === 1 ? 'person has' : 'people have'} registered
                  </p>
                </div>

                <div className="host-actions">
                  <button
                    className="btn btn-outline"
                    onClick={() => setExpanded(isOpen ? null : event._id)}
                  >
                    {isOpen ? 'Hide list' : 'View registrations'}
                  </button>
                  <Link to={`/events/${event._id}`} className="text-link">Open event →</Link>
                </div>

                {isOpen && (
                  <div className="host-attendees">
                    <AttendeeList attendees={event.attendees} compact />
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
