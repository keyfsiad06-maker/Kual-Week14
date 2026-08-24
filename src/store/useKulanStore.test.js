import { describe, it, expect, beforeEach } from 'vitest'
import { useKulanStore, EMPTY_FILTERS, EMPTY_DRAFT } from './useKulanStore.js'
import {
  filterEvents,
  matchesQuery,
  selectSelectedEvent,
  countActiveFilters,
  describeFilters,
  selectCityOptions,
} from './selectors.js'

// A small fixture standing in for what Convex returns.
const EVENTS = [
  {
    _id: 'a',
    title: 'Sunrise Run Club',
    org: 'Lakes Run Collective',
    city: 'Minneapolis, MN',
    category: 'Sports and Fitness',
    online: false,
    startsAt: 300,
  },
  {
    _id: 'b',
    title: 'Beginners Yoga in the Park',
    org: 'Park Slope Wellness',
    city: 'New York, NY',
    category: 'Health and Wellbeing',
    online: false,
    startsAt: 100,
  },
  {
    _id: 'c',
    title: 'Live Study Group',
    org: 'Power BI User Group',
    city: 'Online',
    category: 'Hobbies and Passions',
    online: true,
    startsAt: 200,
  },
]

// Zustand stores are module singletons, so each test starts from a clean slate.
beforeEach(() => {
  useKulanStore.setState({
    events: [],
    status: 'loading',
    selectedEventId: null,
    filters: { ...EMPTY_FILTERS },
    joining: {},
    joinError: '',
    draft: { ...EMPTY_DRAFT },
    lastCreatedId: null,
    notice: null,
  })
})

describe('events', () => {
  it('starts empty and loading', () => {
    const state = useKulanStore.getState()
    expect(state.events).toEqual([])
    expect(state.status).toBe('loading')
  })

  it('setEvents stores the list and flips status to ready', () => {
    useKulanStore.getState().setEvents(EVENTS)
    const state = useKulanStore.getState()
    expect(state.events).toHaveLength(3)
    expect(state.status).toBe('ready')
  })

  it('an empty result is still "ready", not "loading"', () => {
    useKulanStore.getState().setEvents([])
    // The difference that stops an empty list rendering as a spinner forever.
    expect(useKulanStore.getState().status).toBe('ready')
  })
})

describe('selected event', () => {
  it('selects and clears', () => {
    const { selectEvent, clearSelectedEvent } = useKulanStore.getState()
    selectEvent('b')
    expect(useKulanStore.getState().selectedEventId).toBe('b')
    clearSelectedEvent()
    expect(useKulanStore.getState().selectedEventId).toBeNull()
  })

  it('resolves the selected id to the event object', () => {
    useKulanStore.getState().setEvents(EVENTS)
    useKulanStore.getState().selectEvent('c')
    expect(selectSelectedEvent(useKulanStore.getState()).title).toBe('Live Study Group')
  })

  it('returns null when the id is not in the loaded list', () => {
    useKulanStore.getState().setEvents(EVENTS)
    useKulanStore.getState().selectEvent('nope')
    expect(selectSelectedEvent(useKulanStore.getState())).toBeNull()
  })

  it('returns null when nothing is selected', () => {
    useKulanStore.getState().setEvents(EVENTS)
    expect(selectSelectedEvent(useKulanStore.getState())).toBeNull()
  })
})

describe('filters', () => {
  it('each setter changes only its own field', () => {
    const { setQuery, setCity, setCategory, setMode } = useKulanStore.getState()

    setQuery('yoga')
    expect(useKulanStore.getState().filters).toEqual({
      ...EMPTY_FILTERS,
      query: 'yoga',
    })

    setCity('New York, NY')
    setCategory('Health and Wellbeing')
    setMode('in-person')

    expect(useKulanStore.getState().filters).toEqual({
      query: 'yoga',
      city: 'New York, NY',
      category: 'Health and Wellbeing',
      mode: 'in-person',
    })
  })

  it('setFilters merges a partial update', () => {
    useKulanStore.getState().setQuery('run')
    useKulanStore.getState().setFilters({ city: 'Minneapolis, MN' })
    const { filters } = useKulanStore.getState()
    expect(filters.query).toBe('run')
    expect(filters.city).toBe('Minneapolis, MN')
  })

  it('resetFilters restores the defaults', () => {
    const store = useKulanStore.getState()
    store.setQuery('run')
    store.setMode('online')
    store.resetFilters()
    expect(useKulanStore.getState().filters).toEqual(EMPTY_FILTERS)
  })

  it('does not mutate the previous filters object', () => {
    const before = useKulanStore.getState().filters
    useKulanStore.getState().setQuery('run')
    // A new object, and the old one untouched — this is what lets useMemo
    // and React's re-render checks work at all.
    expect(useKulanStore.getState().filters).not.toBe(before)
    expect(before.query).toBe('')
  })
})

describe('filterEvents', () => {
  it('returns everything, soonest first, with no filters', () => {
    const result = filterEvents(EVENTS, EMPTY_FILTERS)
    expect(result.map((e) => e._id)).toEqual(['b', 'c', 'a'])
  })

  it('filters by search text across title, org and city', () => {
    expect(filterEvents(EVENTS, { query: 'yoga' }).map((e) => e._id)).toEqual(['b'])
    expect(filterEvents(EVENTS, { query: 'lakes' }).map((e) => e._id)).toEqual(['a'])
    expect(filterEvents(EVENTS, { query: 'minneapolis' }).map((e) => e._id)).toEqual(['a'])
  })

  it('requires every word to match', () => {
    expect(matchesQuery(EVENTS[1], 'yoga park')).toBe(true)
    expect(matchesQuery(EVENTS[1], 'yoga brewery')).toBe(false)
  })

  it('ignores case and surrounding whitespace', () => {
    expect(filterEvents(EVENTS, { query: '  YOGA  ' }).map((e) => e._id)).toEqual(['b'])
  })

  it('filters by city with a partial match', () => {
    expect(filterEvents(EVENTS, { city: 'New York' }).map((e) => e._id)).toEqual(['b'])
  })

  it('filters by category exactly', () => {
    expect(
      filterEvents(EVENTS, { category: 'Sports and Fitness' }).map((e) => e._id),
    ).toEqual(['a'])
  })

  it('filters by online / in-person mode', () => {
    expect(filterEvents(EVENTS, { mode: 'online' }).map((e) => e._id)).toEqual(['c'])
    expect(filterEvents(EVENTS, { mode: 'in-person' }).map((e) => e._id)).toEqual(['b', 'a'])
  })

  it('combines filters with AND', () => {
    const result = filterEvents(EVENTS, { mode: 'in-person', city: 'Minneapolis' })
    expect(result.map((e) => e._id)).toEqual(['a'])
  })

  it('returns an empty array when nothing matches', () => {
    expect(filterEvents(EVENTS, { query: 'underwater basket weaving' })).toEqual([])
  })

  it('does not mutate the input array', () => {
    const input = [...EVENTS]
    filterEvents(input, EMPTY_FILTERS)
    expect(input.map((e) => e._id)).toEqual(['a', 'b', 'c'])
  })
})

describe('filter summaries', () => {
  it('counts only the filters that are actually doing something', () => {
    expect(countActiveFilters(EMPTY_FILTERS)).toBe(0)
    expect(countActiveFilters({ ...EMPTY_FILTERS, query: '   ' })).toBe(0)
    expect(countActiveFilters({ query: 'run', city: 'NY', category: '', mode: 'online' })).toBe(3)
  })

  it('describes the current filters', () => {
    expect(describeFilters(EMPTY_FILTERS)).toBe('All events')
    expect(describeFilters({ ...EMPTY_FILTERS, query: 'yoga', city: 'New York, NY' }))
      .toBe('“yoga” · in New York, NY')
    expect(describeFilters({ ...EMPTY_FILTERS, mode: 'online' })).toBe('online only')
  })
})

describe('city options', () => {
  it('lists each city once with a count, busiest first', () => {
    const options = selectCityOptions([...EVENTS, { ...EVENTS[0], _id: 'd' }])
    expect(options[0]).toEqual({ city: 'Minneapolis, MN', count: 2 })
    expect(options).toHaveLength(3)
  })

  it('skips events with no city', () => {
    expect(selectCityOptions([{ _id: 'x', startsAt: 1 }])).toEqual([])
  })
})

describe('joining an event', () => {
  it('tracks which event has a request in flight', () => {
    const { beginJoin, endJoin } = useKulanStore.getState()

    beginJoin('a')
    expect(useKulanStore.getState().joining).toEqual({ a: true })
    expect(useKulanStore.getState().isJoining('a')).toBe(true)
    expect(useKulanStore.getState().isJoining('b')).toBe(false)

    endJoin('a')
    expect(useKulanStore.getState().joining).toEqual({})
    expect(useKulanStore.getState().isJoining('a')).toBe(false)
  })

  it('handles two events joining at once', () => {
    const { beginJoin, endJoin } = useKulanStore.getState()
    beginJoin('a')
    beginJoin('b')
    expect(Object.keys(useKulanStore.getState().joining).sort()).toEqual(['a', 'b'])

    endJoin('a')
    // Finishing one must not clear the other.
    expect(useKulanStore.getState().joining).toEqual({ b: true })
  })

  it('beginJoin clears a stale error from a previous attempt', () => {
    useKulanStore.getState().setJoinError('Something went wrong.')
    useKulanStore.getState().beginJoin('a')
    expect(useKulanStore.getState().joinError).toBe('')
  })
})

describe('create-event draft', () => {
  it('merges partial updates and keeps the rest', () => {
    const { updateDraft } = useKulanStore.getState()
    updateDraft({ title: 'Coffee walk' })
    updateDraft({ city: 'Minneapolis, MN' })

    const { draft } = useKulanStore.getState()
    expect(draft.title).toBe('Coffee walk')
    expect(draft.city).toBe('Minneapolis, MN')
    expect(draft.price).toBe('Free') // untouched default survives
  })

  it('resetDraft clears everything back to the blank form', () => {
    useKulanStore.getState().updateDraft({ title: 'Coffee walk', online: true })
    useKulanStore.getState().resetDraft()
    expect(useKulanStore.getState().draft).toEqual(EMPTY_DRAFT)
  })

  it('records the id of the event that was just created', () => {
    useKulanStore.getState().setLastCreated('new-id')
    expect(useKulanStore.getState().lastCreatedId).toBe('new-id')
  })
})

describe('notices', () => {
  it('shows and dismisses', () => {
    useKulanStore.getState().showNotice('Event published.')
    expect(useKulanStore.getState().notice).toBe('Event published.')
    useKulanStore.getState().dismissNotice()
    expect(useKulanStore.getState().notice).toBeNull()
  })
})

describe('features working together', () => {
  it('search then switch to online only narrows the result', () => {
    const store = useKulanStore.getState()
    store.setEvents(EVENTS)
    store.setQuery('group')

    let state = useKulanStore.getState()
    expect(filterEvents(state.events, state.filters).map((e) => e._id)).toEqual(['c'])

    useKulanStore.getState().setMode('in-person')
    state = useKulanStore.getState()
    // "Live Study Group" is online, so the in-person filter empties the list.
    expect(filterEvents(state.events, state.filters)).toEqual([])
  })

  it('a newly created event appears once the store is refreshed', () => {
    const store = useKulanStore.getState()
    store.setEvents(EVENTS)
    store.setQuery('coffee')

    let state = useKulanStore.getState()
    expect(filterEvents(state.events, state.filters)).toEqual([])

    // What EventsSync does when Convex pushes the new event down.
    useKulanStore.getState().setEvents([
      ...EVENTS,
      {
        _id: 'd',
        title: 'Sunday Coffee Walk',
        org: 'Me',
        city: 'Minneapolis, MN',
        category: 'Social Activities',
        online: false,
        startsAt: 50,
      },
    ])

    state = useKulanStore.getState()
    expect(filterEvents(state.events, state.filters).map((e) => e._id)).toEqual(['d'])
  })

  it('selecting an event survives a filter change', () => {
    const store = useKulanStore.getState()
    store.setEvents(EVENTS)
    store.selectEvent('a')
    store.setMode('online')

    // Filtering the list must not deselect what the detail page is showing.
    expect(selectSelectedEvent(useKulanStore.getState())?._id).toBe('a')
  })
})
