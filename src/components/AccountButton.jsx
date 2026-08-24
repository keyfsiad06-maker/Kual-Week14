import { useQuery } from 'convex/react'
import { useAuthActions } from '@convex-dev/auth/react'
import { api } from '../../convex/_generated/api'

// Shown when the visitor is signed in: their name/email chip + a Sign out button.
export default function AccountButton() {
  const { signOut } = useAuthActions()
  const user = useQuery(api.users.currentUser)
  const label = user?.name || user?.email || 'Account'
  const initial = (label[0] || 'U').toUpperCase()

  return (
    <div className="account">
      <span className="account-chip" title={user?.email || ''}>
        <span className="account-avatar">{initial}</span>
        <span className="account-name">{label}</span>
      </span>
      <button className="btn btn-outline" onClick={() => signOut()}>
        Sign out
      </button>
    </div>
  )
}
