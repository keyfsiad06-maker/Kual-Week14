import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useConvexAuth } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { api } from '../../convex/_generated/api'
import { useAuthDialog } from '../authDialogContext.js'

export default function ProfilePage() {
  const { isAuthenticated, isLoading } = useConvexAuth()
  const { openSignIn } = useAuthDialog()
  const { signOut } = useAuthActions()
  const navigate = useNavigate()

  const user = useQuery(api.users.currentUser)
  const hosting = useQuery(api.events.myEvents)
  const joined = useQuery(api.events.joinedEvents)
  const updateProfile = useMutation(api.users.updateProfile)

  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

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
          <h1 className="detail-title">My Profile</h1>
          <p className="empty-state">Log in to see your profile.</p>
          <div className="empty-actions">
            <button className="btn btn-dark btn-lg" onClick={openSignIn}>Log in</button>
          </div>
        </div>
      </div>
    )
  }

  function startEditing() {
    setName(user?.name || '')
    setError('')
    setEditing(true)
  }

  async function handleSave(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await updateProfile({ name })
      setEditing(false)
    } catch {
      setError('Could not save that name. Try something between 1 and 60 characters.')
    } finally {
      setSaving(false)
    }
  }

  const label = user?.name || user?.email || 'Kulan member'
  const initial = label[0].toUpperCase()

  return (
    <div className="container">
      <div className="form-page">
        <h1 className="detail-title">My Profile</h1>

        <div className="profile-card">
          <span className="profile-avatar">{initial}</span>

          <div className="profile-id">
            {editing ? (
              <form className="profile-edit" onSubmit={handleSave}>
                <input
                  className="auth-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your display name"
                  maxLength={60}
                  autoFocus
                />
                <div className="form-actions">
                  <button className="btn btn-dark" type="submit" disabled={saving}>
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
                {error && <p className="auth-error">{error}</p>}
              </form>
            ) : (
              <>
                <h2 className="profile-name">{user?.name || 'No name set'}</h2>
                <p className="profile-email">{user?.email}</p>
                <button className="btn btn-outline" onClick={startEditing}>
                  Edit name
                </button>
              </>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <Link to="/my-events" className="stat-card">
            <span className="stat-number">{hosting?.length ?? '–'}</span>
            <span className="stat-label">Events hosting</span>
          </Link>
          <Link to="/registered" className="stat-card">
            <span className="stat-number">{joined?.length ?? '–'}</span>
            <span className="stat-label">Events registered</span>
          </Link>
          <Link to="/create" className="stat-card stat-card--action">
            <span className="stat-number">＋</span>
            <span className="stat-label">Create event</span>
          </Link>
        </div>

        <h2 className="detail-subtitle">Account</h2>
        <p className="block-sub">
          You&apos;re signed in as <strong>{user?.email}</strong>. Only you can see this
          page, and only you can edit or delete the events you host.
        </p>
        <div className="form-actions">
          <button
            className="btn btn-outline"
            onClick={async () => {
              await signOut()
              navigate('/')
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}
