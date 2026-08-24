import { useEffect } from 'react'
import { useKulanStore } from '../store/useKulanStore.js'

/**
 * A one-line confirmation banner driven entirely by the store, so any component
 * can raise a message with `showNotice('…')` without passing a callback down.
 */
export default function NoticeBar() {
  const notice = useKulanStore((state) => state.notice)
  const dismissNotice = useKulanStore((state) => state.dismissNotice)

  // Auto-dismiss, and clear the timer if the notice changes first — otherwise
  // an old timer would close a newer message early.
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(dismissNotice, 4000)
    return () => clearTimeout(timer)
  }, [notice, dismissNotice])

  if (!notice) return null

  return (
    <div className="notice-bar" role="status">
      <span>✅ {notice}</span>
      <button
        type="button"
        className="notice-close"
        onClick={dismissNotice}
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  )
}
