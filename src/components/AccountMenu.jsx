import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { api } from '../../convex/_generated/api'

const ITEMS = [
  { to: '/my-events', label: 'My Events', icon: '📋' },
  { to: '/create', label: 'Create Event', icon: '➕' },
  { to: '/registered', label: 'Registered Events', icon: '🎟️' },
  { to: '/profile', label: 'My Profile', icon: '👤' },
]

export default function AccountMenu() {
  const { signOut } = useAuthActions()
  const navigate = useNavigate()
  const user = useQuery(api.users.currentUser)

  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  const label = user?.name || user?.email || 'Account'
  const initial = (label[0] || 'U').toUpperCase()

  // Close on a click anywhere outside, and on Escape. Both listeners are
  // removed when the menu closes, so nothing keeps running in the background.
  useEffect(() => {
    if (!open) return

    function onPointerDown(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  async function handleLogout() {
    setOpen(false)
    await signOut()
    navigate('/')
  }

  return (
    <div className="account-menu" ref={wrapRef}>
      <button
        type="button"
        className="account-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="account-avatar">{initial}</span>
        <span className="account-name">{label}</span>
        <span className={open ? 'account-caret account-caret--up' : 'account-caret'}>
          ▾
        </span>
      </button>

      {open && (
        <div className="account-dropdown" role="menu">
          <div className="account-dropdown-head">
            <span className="account-avatar account-avatar--lg">{initial}</span>
            <div className="account-dropdown-id">
              <strong>{user?.name || 'Kulan member'}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <div className="account-dropdown-list">
            {ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="account-item"
                role="menuitem"
                onClick={() => setOpen(false)}
              >
                <span className="account-item-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>

          <button
            type="button"
            className="account-item account-item--logout"
            role="menuitem"
            onClick={handleLogout}
          >
            <span className="account-item-icon">↩</span>
            Logout
          </button>
        </div>
      )}
    </div>
  )
}
