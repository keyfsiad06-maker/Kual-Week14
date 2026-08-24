# The Kulan Zustand store

Written for the assignment: *build a small React application using a Zustand
store with AI assistance and integrate it into the larger Kulan website.*

---

## 1. Where it lives

```
src/store/
  useKulanStore.js       the store — state + actions, created with create()
  selectors.js           pure derivation helpers (filtering, summaries)
  useFiltersFromUrl.js   hydrates filters from the query string
  useKulanStore.test.js  35 unit tests
src/components/
  EventsSync.jsx         the one bridge between Convex and the store
  NoticeBar.jsx          a banner driven only by store state
```

Run the tests with:

```bash
npm test
```

---

## 2. No provider

Zustand's `create` returns a hook that reads from a module-level store, so there
is nothing to wrap the tree in. `App.jsx` has **no** store provider — components
just `import { useKulanStore }` and call it.

The only element the store adds to the tree is `<EventsSync />`, and that isn't a
provider: it renders `null` and exists purely to run one Convex query and push
the result into the store.

Compare with `AuthDialogProvider`, which is still there — that one is React
context and genuinely needs a provider. Keeping both in the same file makes the
difference easy to see.

---

## 3. What the store holds

| Slice | Purpose |
| --- | --- |
| `events`, `status` | the event list, mirrored from Convex; `'loading'` until the first result |
| `selectedEventId` | which event the detail page is showing |
| `filters` | `{ query, city, category, mode }` — search text, location and type |
| `joining`, `joinError` | which events have a join/leave request in flight |
| `draft`, `lastCreatedId` | the half-written Create Event form |
| `notice` | the one-line confirmation banner |

Actions are defined **inside** the store next to the state they change
(`setQuery`, `selectEvent`, `beginJoin`, `updateDraft`, `resetFilters`, …), so
there is no separate actions file and no reducer indirection.

---

## 4. The one design decision worth defending

Kulan already has a backend. Convex owns events for real — it validates them,
enforces permissions and pushes live updates. So the store does **not** become a
second source of truth. It holds a **read-only mirror** plus all the UI state
around it, and there is exactly one place where the two meet:

```
Convex  ──►  EventsSync  ──►  store.events  ──►  every page
```

If you ever find a second component calling `api.events.list` and writing to the
store, that's the bug — the mirror and the server will drift.

The practical win: the home page used to fire two separate queries (near-you and
online). Now one query feeds the store and both sections filter it locally.

**The trade-off, stated honestly.** Search on `/search` is now client-side over
the loaded events instead of using Convex's `search_title` full-text index. That
is fine at this size — the store holds up to 50 events — and it makes the
assignment's "search lives in the store" requirement real. The server-side
`events.search` query is still in `convex/events.ts` and is what you would switch
back to if the event count grew past what's sensible to ship to the browser.

---

## 5. Selectors: the rule that matters

**Never pass a selector that builds a new array or object straight to the hook.**

```js
// ✗ Wrong — a new array every call. Zustand v5 sees an unstable snapshot and
//   React can spin into a render loop.
const visible = useKulanStore((s) => s.events.filter(...))

// ✓ Right — subscribe to raw slices, derive inside useMemo.
const events = useKulanStore((s) => s.events)
const filters = useKulanStore((s) => s.filters)
const visible = useMemo(() => filterEvents(events, filters), [events, filters])
```

That's why `selectors.js` exports plain functions rather than store selectors.
It also means every one of them is directly unit-testable without React.

Selecting a single primitive or a stable function reference is always fine:

```js
const query   = useKulanStore((s) => s.filters.query)  // string
const setQuery = useKulanStore((s) => s.setQuery)      // stable identity
```

Because actions never change identity, a component that subscribes only to
actions never re-renders from a store update. `EventsSync` relies on that.

---

## 6. Filters and the URL

Filters flow **one direction**:

```
URL  ──►  store  ──►  components
```

Chips and links write to the query string; `useFiltersFromUrl` is the only thing
that writes those filters into the store. Two writers for one value is where
loops come from.

It **merges** rather than replaces — a parameter that isn't in the URL leaves
that filter alone. That's what lets you type a search on the home page and still
have it when you land on `/events`. Clearing is therefore explicit: the *Clear
filters* button calls `resetFilters()` and empties the query string, rather than
clearing being a side effect of every navigation.

> This was a genuine bug caught in testing. The first version replaced all four
> filters on every URL change, so typing a search and clicking **Events** silently
> wiped the text. The browser test asserts it doesn't happen now.

---

## 7. What the tests cover

`npm test` → 35 tests, all pure, no DOM required.

- every action changes only what it should
- `setEvents([])` flips status to `ready`, not `loading` (otherwise an empty list
  renders as a spinner forever)
- filters are replaced immutably — the old object stays untouched, which is what
  makes `useMemo` and React's re-render checks work
- the filter pipeline: text across title/org/city, partial city match, exact
  category, online/in-person, all combined with AND
- multi-word search requires every word to match
- two events joining at once — finishing one must not clear the other
- draft merges partial updates and `resetDraft` restores the blank form
- **features working together**: search then narrow by mode; a newly created
  event appearing once the store refreshes; a selected event surviving a filter
  change

Beyond the unit tests, a headless-browser pass checks every route for React's
`Maximum update depth` and `getSnapshot should be cached` warnings — the two
symptoms of an unstable selector — and confirms deep links hydrate the chips.

---

## 8. Working with AI on this

The prompts that produced this code, in order:

1. *"Kulan is a React + Convex app. Design a Zustand store that owns events,
   selected event, search and location filters, join state and the create-event
   draft. Convex already owns the events for real — decide what belongs in the
   store and justify it."*
2. *"Write the store with `create`, actions defined inside the store, no
   provider. Keep derived data out of the store itself."*
3. *"Write Vitest tests for every action and selector, including two events
   joining at once and an event created while a filter is active."*
4. *"Wire the header search, events page, city page, detail page and create form
   to the store using selectors."*
5. *"Check every route in a headless browser for render loops and unstable
   snapshot warnings."*

What the review changed:

- **Selectors returning arrays were moved out of the hook.** The first draft had
  `useKulanStore(selectFilteredEvents)`, which is the render-loop trap described
  in §5. Caught by reading the Zustand v5 notes, not by the code failing loudly.
- **URL hydration was changed from replace to merge**, after the browser test
  showed the search box clearing on navigation (§6).
- **`status` was kept separate from `events.length`.** "No events" and "not
  loaded yet" are different screens, and conflating them is how you get a list
  that flashes *No events found* before the data arrives.
- **The store was kept out of anything the server enforces.** Join permission,
  ownership and validation stay server-side in `convex/events.ts`. The store
  tracks that a request is *in flight*, never whether it is *allowed*.
