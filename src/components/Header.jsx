import { Link, useNavigate } from 'react-router-dom'
import { Authenticated, Unauthenticated, AuthLoading } from 'convex/react'
import { useAuthDialog } from '../authDialogContext.js'
import { useKulanStore } from '../store/useKulanStore.js'
import AccountMenu from './AccountMenu.jsx'

export default function Header() {
  const navigate = useNavigate()
  const { openSignIn, openSignUp } = useAuthDialog()

  // The search bar is a view of the store, not its own useState. That's why the
  // text is still there when you land on the results page, and why typing here
  // filters the Events page live while you're already on it.
  const query = useKulanStore((state) => state.filters.query)
  const city = useKulanStore((state) => state.filters.city)
  const setQuery = useKulanStore((state) => state.setQuery)
  const setCity = useKulanStore((state) => state.setCity)

  function handleSearch(e) {
    e.preventDefault()
    // Submitting also writes the filters into the URL, so the result page can
    // be shared or refreshed — the store alone wouldn't survive a reload.
    const params = new URLSearchParams()
    if (query.trim()) params.set('q', query.trim())
    if (city.trim()) params.set('city', city.trim())
    navigate(`/search?${params.toString()}`)
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link className="logo" to="/">
          <span className="logo-mark">K</span>
          <span className="logo-text">Kulan</span>
        </Link>

        <form className="search" onSubmit={handleSearch}>
          <label className="search-field">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search events"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="search-field search-field--divider">
            <span className="search-icon">📍</span>
            <input
              type="text"
              placeholder="Any city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </label>
          <button className="search-btn" type="submit" aria-label="Search">
            🔍
          </button>
        </form>

        <nav className="header-nav">
          <Link to="/events" className="nav-link">Events</Link>

          <AuthLoading>
            <span className="nav-link nav-muted">…</span>
          </AuthLoading>

          <Unauthenticated>
            <button className="nav-link nav-btn" onClick={openSignIn}>
              Log in
            </button>
            <button className="btn btn-outline" onClick={openSignUp}>
              Sign up
            </button>
          </Unauthenticated>

          {/* Everything a signed-in member can do lives in this one dropdown. */}
          <Authenticated>
            <AccountMenu />
          </Authenticated>
        </nav>
      </div>
    </header>
  )
}
