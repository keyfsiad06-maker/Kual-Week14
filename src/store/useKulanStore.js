import { create } from 'zustand'

/**
 * The Kulan client store.
 *
 * Zustand needs no <Provider> — `create` returns a hook that reads from a module
 * level store, so components just import it. That's why App.jsx has no extra
 * wrapper around the tree for this.
 *
 * What lives here:
 *   events            the event list, mirrored from the Convex query in EventsSync
 *   selectedEventId   which event the detail page is showing
 *   filters           search text, city, category and online/in-person mode
 *   joining           which events have a join/leave request in flight
 *   draft             the half-written Create Event form
 *
 * What does NOT live here: anything the server owns for real. Convex stays the
 * source of truth — the store holds a read-only mirror plus the UI state around
 * it, so there is exactly one place (EventsSync) where the two meet.
 */

export const EMPTY_FILTERS = {
  query: '',
  city: '',
  category: '',
  mode: 'all', // 'all' | 'online' | 'in-person'
}

export const EMPTY_DRAFT = {
  title: '',
  description: '',
  startsAt: '',
  city: '',
  location: '',
  category: '',
  online: false,
  price: 'Free',
  emoji: '🎈',
  img: '',
}

export const useKulanStore = create((set, get) => ({
  /* ---------------- events ---------------- */

  events: [],
  // 'loading' until the first Convex result lands, then 'ready'.
  status: 'loading',

  setEvents: (events) => set({ events, status: 'ready' }),
  setStatus: (status) => set({ status }),

  /* ---------------- selected event ---------------- */

  selectedEventId: null,
  selectEvent: (eventId) => set({ selectedEventId: eventId ?? null }),
  clearSelectedEvent: () => set({ selectedEventId: null }),

  /* ---------------- search + location filters ---------------- */

  filters: { ...EMPTY_FILTERS },

  setQuery: (query) =>
    set((state) => ({ filters: { ...state.filters, query } })),

  setCity: (city) =>
    set((state) => ({ filters: { ...state.filters, city } })),

  setCategory: (category) =>
    set((state) => ({ filters: { ...state.filters, category } })),

  setMode: (mode) =>
    set((state) => ({ filters: { ...state.filters, mode } })),

  /** Replace several filters at once — used when hydrating from the URL. */
  setFilters: (partial) =>
    set((state) => ({ filters: { ...state.filters, ...partial } })),

  resetFilters: () => set({ filters: { ...EMPTY_FILTERS } }),

  /* ---------------- joining / registering ---------------- */

  // { [eventId]: true } while a join or leave mutation is in flight, so the
  // button can disable itself without each page keeping its own useState.
  joining: {},

  beginJoin: (eventId) =>
    set((state) => ({
      joining: { ...state.joining, [eventId]: true },
      joinError: '',
    })),

  endJoin: (eventId) =>
    set((state) => {
      // Delete the key rather than setting it false, so `joining` stays small.
      const next = { ...state.joining }
      delete next[eventId]
      return { joining: next }
    }),

  joinError: '',
  setJoinError: (joinError) => set({ joinError }),

  /* ---------------- creating an event ---------------- */

  draft: { ...EMPTY_DRAFT },

  updateDraft: (patch) =>
    set((state) => ({ draft: { ...state.draft, ...patch } })),

  resetDraft: () => set({ draft: { ...EMPTY_DRAFT } }),

  // Set right after a successful create, so the detail page can say "published".
  lastCreatedId: null,
  setLastCreated: (lastCreatedId) => set({ lastCreatedId }),

  /* ---------------- small feedback banner ---------------- */

  notice: null,
  showNotice: (notice) => set({ notice }),
  dismissNotice: () => set({ notice: null }),

  /* ---------------- convenience ---------------- */

  /**
   * Reads (rather than subscribes) — handy inside event handlers where you want
   * the current value without re-rendering on every change.
   */
  isJoining: (eventId) => Boolean(get().joining[eventId]),
}))
