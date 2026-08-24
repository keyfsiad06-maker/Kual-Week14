import { Link } from 'react-router-dom'
import Photo from './Photo.jsx'

export default function EventCard({ event }) {
  return (
    // Convex gives every document a string `_id`, which becomes the URL segment.
    // A real <Link> means the card can be opened in a new tab, bookmarked and
    // refreshed — all the things a plain onClick handler would break.
    <Link to={`/events/${event._id}`} className="event-card">
      <div className="event-thumb" style={{ background: event.grad }}>
        <span className="event-thumb-emoji">{event.emoji}</span>
        <Photo src={event.img} alt={event.title} className="event-img" />
        <span className="event-badge">{event.price || 'Free'}</span>
      </div>
      <div className="event-body">
        <h3 className="event-title">{event.title}</h3>
        <p className="event-date">{event.date}</p>
        <div className="event-meta">
          <span className="event-org">by {event.org}</span>
          {event.online && <span className="event-online">💻 Online</span>}
        </div>
        {typeof event.attendeeCount === 'number' && (
          <p className="event-attendees">
            👥 {event.attendeeCount} going
          </p>
        )}
      </div>
    </Link>
  )
}
