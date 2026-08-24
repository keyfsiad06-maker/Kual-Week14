import { Link } from 'react-router-dom'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { cities as fallbackCities } from '../data.js'
import Photo from './Photo.jsx'

// Artwork for the cities we have photos for; anything else gets a neutral card.
const ART = Object.fromEntries(
  fallbackCities.map((c) => [c.name, { grad: c.grad, emoji: c.emoji, img: c.img }]),
)
const DEFAULT_ART = {
  grad: 'linear-gradient(135deg,#4b5563,#9ca3af)',
  emoji: '📍',
  img: undefined,
}

export default function Cities() {
  // Real cities, taken from the events that actually exist in the database.
  const liveCities = useQuery(api.events.cities)

  const list =
    liveCities && liveCities.length > 0
      ? liveCities.slice(0, 6)
      : fallbackCities.map((c) => ({ city: c.name, count: 0 }))

  return (
    <section className="section">
      <h2 className="block-title">
        Popular cities on Kulan <span className="scribble">we're everywhere!</span>
      </h2>
      <p className="block-sub">
        Looking for fun things to do near you? See what Kulan organizers are planning
        in cities around the country.
      </p>
      <div className="city-grid">
        {list.map(({ city, count }) => {
          // A city name can contain a comma and a space ("Saint Paul, MN"), so it
          // has to be percent-encoded before it goes into the path.
          const art = ART[city] ?? DEFAULT_ART
          return (
            <Link
              key={city}
              to={`/city/${encodeURIComponent(city)}`}
              className="city-card"
            >
              <div className="city-photo" style={{ background: art.grad }}>
                <span className="city-emoji">{art.emoji}</span>
                <Photo src={art.img} alt={city} className="city-img" />
              </div>
              <span className="city-name">{city}</span>
              {count > 0 && (
                <span className="city-count">
                  {count} {count === 1 ? 'event' : 'events'}
                </span>
              )}
            </Link>
          )
        })}
      </div>
    </section>
  )
}
