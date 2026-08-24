import { useEffect } from 'react'
import { useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { useKulanStore } from '../store/useKulanStore.js'

/**
 * The single bridge between Convex and the Zustand store.
 *
 * It renders nothing. It runs one live query and pushes the result into the
 * store, so every page below reads events from the store instead of firing its
 * own query. Keeping this in exactly one place is what stops the mirror and the
 * server drifting apart — if you find yourself writing a second one of these,
 * that's the bug.
 */
export default function EventsSync() {
  const events = useQuery(api.events.list, { limit: 50 })

  // Subscribe to the actions, not the data — action identities never change,
  // so this component never re-renders because of a store update.
  const setEvents = useKulanStore((state) => state.setEvents)
  const setStatus = useKulanStore((state) => state.setStatus)

  useEffect(() => {
    if (events === undefined) {
      setStatus('loading')
      return
    }
    setEvents(events)
  }, [events, setEvents, setStatus])

  return null
}
