import EventCard from './EventCard.jsx'

/**
 * Renders a list of events, or the right message when there's nothing to show.
 *
 * `events` is undefined while a Convex query is still loading, an array once it
 * has resolved. Telling those two apart matters: an empty array means "no
 * results", undefined means "not known yet" — and showing "no results" during
 * loading is exactly the kind of flicker that makes an app feel broken.
 */
export default function EventGrid({ events, empty = 'No events here yet.' }) {
  if (events === undefined) {
    return (
      <div className="event-grid">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="event-card event-card--skeleton">
            <div className="event-thumb skeleton-block" />
            <div className="event-body">
              <div className="skeleton-line" />
              <div className="skeleton-line skeleton-line--short" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (events.length === 0) {
    return <p className="empty-state">{empty}</p>
  }

  return (
    <div className="event-grid">
      {events.map((event) => (
        <EventCard key={event._id} event={event} />
      ))}
    </div>
  )
}
