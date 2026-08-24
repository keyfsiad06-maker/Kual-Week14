/**
 * The registration list for one event. Only ever rendered for the organizer —
 * the server returns `null` to everyone else, so `attendees` is null rather
 * than an array when you don't own the event.
 */
export default function AttendeeList({ attendees, compact = false }) {
  if (attendees === undefined) {
    return <p className="empty-state">Loading registrations…</p>
  }
  if (attendees === null) return null

  if (attendees.length === 0) {
    return (
      <p className="attendee-empty">
        No one has registered yet. Share the link and they&apos;ll show up here.
      </p>
    )
  }

  return (
    <div className={compact ? 'attendee-box attendee-box--compact' : 'attendee-box'}>
      <table className="attendee-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Email</th>
            <th>Registered</th>
          </tr>
        </thead>
        <tbody>
          {attendees.map((person, index) => (
            <tr key={person.rsvpId}>
              <td className="attendee-index">{index + 1}</td>
              <td>
                <span className="attendee-avatar">
                  {(person.name || person.email || '?')[0].toUpperCase()}
                </span>
                {person.name || '—'}
              </td>
              <td className="attendee-email">{person.email || '—'}</td>
              <td className="attendee-when">
                {new Date(person.joinedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
