import { useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useConvexAuth } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useAuthDialog } from '../authDialogContext.js'
import { useKulanStore } from '../store/useKulanStore.js'
import Photo from '../components/Photo.jsx'
import AttendeeList from '../components/AttendeeList.jsx'

export default function EventDetailPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useConvexAuth()
  const { openSignIn } = useAuthDialog()

  // The query returns `undefined` while loading and `null` when the id is
  // malformed or the event is gone — two different states that need two
  // different screens.
  const event = useQuery(api.events.get, { eventId })
  // Returns null unless you're this event's organizer — the check is server-side.
  const attendees = useQuery(api.events.attendees, { eventId })
  const join = useMutation(api.events.join)
  const leave = useMutation(api.events.leave)
  const remove = useMutation(api.events.remove)

  // The in-flight flag and the error live in the store, so any other component
  // (a card, a list row) can tell that this event is mid-request too.
  const busy = useKulanStore((state) => Boolean(state.joining[eventId]))
  const error = useKulanStore((state) => state.joinError)
  const beginJoin = useKulanStore((state) => state.beginJoin)
  const endJoin = useKulanStore((state) => state.endJoin)
  const setJoinError = useKulanStore((state) => state.setJoinError)
  const selectEvent = useKulanStore((state) => state.selectEvent)
  const clearSelectedEvent = useKulanStore((state) => state.clearSelectedEvent)

  // "Which event is open" is store state — that's what selectedEventId means.
  // Clearing on unmount keeps it honest when you navigate away.
  useEffect(() => {
    selectEvent(eventId)
    setJoinError('')
    return () => clearSelectedEvent()
  }, [eventId, selectEvent, clearSelectedEvent, setJoinError])

  if (event === undefined) {
    return (
      <div className="container">
        <div className="page-state">
          <p className="empty-state">Loading event…</p>
        </div>
      </div>
    )
  }

  if (event === null) {
    return (
      <div className="container">
        <div className="page-state">
          <h1 className="detail-title">We couldn&apos;t find that event</h1>
          <p className="empty-state">
            The link may be broken, or the event was deleted.{' '}
            <Link to="/" className="text-link">Back to all events</Link>
          </p>
        </div>
      </div>
    )
  }

  async function handleJoinToggle() {
    // Not signed in? Open the sign-in modal instead of failing server-side.
    if (!isAuthenticated) {
      openSignIn()
      return
    }
    beginJoin(event._id)
    try {
      if (event.isJoined) {
        await leave({ eventId: event._id })
      } else {
        await join({ eventId: event._id })
      }
    } catch {
      setJoinError('Something went wrong. Please try again.')
    } finally {
      endJoin(event._id)
    }
  }

  async function handleDelete() {
    beginJoin(event._id)
    try {
      await remove({ eventId: event._id })
      navigate('/my-events')
    } catch {
      setJoinError('Could not delete this event.')
      endJoin(event._id)
    }
  }

  const startsAt = new Date(event.startsAt)

  return (
    <div className="container">
      <article className="detail">
        <Link to="/events" className="text-link detail-back">← Back to events</Link>

        <div className="detail-hero" style={{ background: event.grad }}>
          <span className="detail-hero-emoji">{event.emoji}</span>
          <Photo src={event.img} alt={event.title} className="detail-hero-img" />
        </div>

        <div className="detail-layout">
          <div className="detail-main">
            <p className="detail-eyebrow">{event.category}</p>
            <h1 className="detail-title">{event.title}</h1>
            <p className="detail-org">Hosted by {event.organizerName || event.org}</p>

            <dl className="detail-facts">
              <div>
                <dt>📅 When</dt>
                <dd>
                  {startsAt.toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                  <br />
                  {startsAt.toLocaleTimeString(undefined, {
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
                </dd>
              </div>
              <div>
                <dt>{event.online ? '💻 Where' : '📍 Where'}</dt>
                <dd>
                  {event.location}
                  {!event.online && (
                    <>
                      <br />
                      <Link
                        to={`/city/${encodeURIComponent(event.city)}`}
                        className="text-link"
                      >
                        More events in {event.city}
                      </Link>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt>🎟️ Price</dt>
                <dd>{event.price}</dd>
              </div>
              <div>
                <dt>👥 Going</dt>
                <dd>{event.attendeeCount}</dd>
              </div>
            </dl>

            <h2 className="detail-subtitle">About this event</h2>
            <p className="detail-description">{event.description}</p>

            {/* Organizer-only: who registered. Everyone else gets null back. */}
            {event.isOrganizer && (
              <section className="registrations">
                <h2 className="detail-subtitle">
                  Registrations
                  {Array.isArray(attendees) && (
                    <span className="count-pill">{attendees.length}</span>
                  )}
                </h2>
                <p className="block-sub">
                  Only you can see this list — you created the event.
                </p>
                <AttendeeList attendees={attendees} />
              </section>
            )}
          </div>

          <aside className="detail-aside">
            <div className="rsvp-card">
              <p className="rsvp-date">{event.date}</p>
              <p className="rsvp-price">{event.price}</p>

              <button
                className={event.isJoined ? 'btn btn-outline btn-lg' : 'btn btn-dark btn-lg'}
                onClick={handleJoinToggle}
                disabled={busy}
              >
                {busy
                  ? 'Please wait…'
                  : event.isJoined
                    ? "You're going — cancel?"
                    : isAuthenticated
                      ? 'Join this event'
                      : 'Log in to join'}
              </button>

              {event.isJoined && (
                <p className="rsvp-note">
                  ✅ You&apos;re registered. It&apos;s on your{' '}
                  <Link to="/registered" className="text-link">Registered Events</Link> page.
                </p>
              )}

              {error && <p className="auth-error">{error}</p>}

              {event.isOrganizer && (
                <button
                  className="btn btn-danger-link"
                  onClick={handleDelete}
                  disabled={busy}
                >
                  Delete event
                </button>
              )}
            </div>
          </aside>
        </div>
      </article>
    </div>
  )
}
