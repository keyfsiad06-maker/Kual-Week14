# Kulan — landing page clone (React + Vite)

A faithful recreation of the Kulan homepage built with **React 19** and **Vite**,
using real community photography.

## Run it

```bash
npm install
npm run dev      # dev server (http://localhost:5173)
npm run build    # production build -> dist/
npm run preview  # preview the production build
```

## Authentication (Convex)

Sign In / Sign Out are powered by **[Convex](https://convex.dev)** + **Convex Auth**
(email + password). The backend lives in `convex/` and the UI in
`src/components/AuthModal.jsx` + `AccountButton.jsx`.

### One-time setup

You need a free Convex account. From the project folder:

```bash
# 1. Start Convex — this creates your deployment, writes VITE_CONVEX_URL to
#    .env.local, and pushes the functions in convex/ (schema, auth, http).
npx convex dev

# 2. In a second terminal, configure the auth keys on your deployment
#    (generates JWT_PRIVATE_KEY, JWKS and SITE_URL). Follow the prompts.
npx @convex-dev/auth

# 3. Run the app (keep `npx convex dev` running alongside it).
npm run dev
```

After that:

- Click **Sign up** to create an account (name + email + password).
- Click **Log in** to sign back in.
- When signed in, the header shows your name/email chip and a **Sign out** button.

### How it fits together

- `convex/schema.ts` — pulls in Convex Auth's `authTables` (users, sessions, …).
- `convex/auth.ts` — configures the `Password` provider; stores name + email.
- `convex/http.ts` / `convex/auth.config.ts` — auth HTTP routes + JWT config.
- `convex/users.ts` — `currentUser` query used to show who's signed in.
- `src/main.jsx` — wraps the app in `ConvexAuthProvider`.
- `Header.jsx` — swaps between `<Unauthenticated>` (Log in / Sign up) and
  `<Authenticated>` (account chip + Sign out) using Convex's auth components.

> The `convex/_generated/api.js` file is a committed stub so the project builds
> before your first `npx convex dev`; Convex regenerates it (identically) on run.
> Until you run `npx convex dev`, the auth buttons render but can't reach a
> backend — the setup steps above connect them.

## Events (browse, create, join, search)

Events live in Convex, not in `src/data.js` — creating one from the UI writes a row
that everyone sees immediately.

### Routes

| URL | Page | What it does |
| --- | --- | --- |
| `/` | `HomePage` | Hero, near-you events, online events, categories, cities |
| `/events` | `EventsPage` | The Kulan Events page — everything, with online / category chips |
| `/events/:eventId` | `EventDetailPage` | Full details + Join / Cancel + delete (organizer only) |
| `/create` | `CreateEventPage` | The new-event form (sign-in required) |
| `/my-events` | `MyEventsPage` | Events you **host**, each with its registration list |
| `/registered` | `RegisteredEventsPage` | Events you **joined**, split into upcoming and past |
| `/profile` | `ProfilePage` | Display name, email, counts, logout |
| `/search?q=&city=&category=&online=1` | `SearchPage` | Full-text search + filters, all held in the URL |
| `/city/:city` | `CityPage` | Every event in one city |

Because the filters live in the URL, a search result can be bookmarked, refreshed and
shared — that's why the header search bar calls `navigate()` instead of holding state.

### Backend (`convex/`)

- `schema.ts` — `events` and `rsvps` tables next to the auth tables. `events` carries a
  denormalized `attendeeCount` so listing pages never count rsvp rows, plus a
  `search_title` full-text index used by `/search`.
- `events.ts` — `list`, `get`, `search`, `cities`, `myEvents`, `joinedEvents` queries and
  `create`, `join`, `leave`, `remove` mutations.
- `seed.ts` — `demoEvents` loads the sixteen sample events.

Two details worth knowing:

- **`events.get` takes a `v.string()`, not a `v.id("events")`.** The id comes from the URL,
  where a visitor can type anything. `ctx.db.normalizeId` returns `null` for a malformed id
  instead of throwing, so a bad link shows a friendly "we couldn't find that event" page.
- **No mutation accepts a `userId` argument.** The signed-in user is always read
  server-side with `getAuthUserId(ctx)`, because a browser can lie about who it is.

### The account menu

Signing in swaps the Log in / Sign up buttons for a dropdown
(`components/AccountMenu.jsx`) holding **My Events**, **Create Event**,
**Registered Events**, **My Profile** and **Logout**. It closes on outside click,
on Escape, and when you pick an item — the listeners are attached only while it's
open, so nothing runs in the background.

### Who can see what

Every ownership rule is enforced on the server, not in the UI:

| Action | Rule |
| --- | --- |
| See an event's registration list | `events.attendees` returns `null` unless `event.organizerId` equals your session's user id |
| Delete an event | `events.remove` throws unless you're the organizer |
| Create / join / leave | require a session; the user id comes from `getAuthUserId(ctx)`, never from an argument |
| Edit a profile | `users.updateProfile` patches *your* row — there is no `userId` parameter |

Hiding a list in React only hides it from the eye, not from the network tab. That's
why the attendee list is withheld by the query itself.

### Event images

`CreateEventPage` uploads through Convex file storage in three steps: ask
`events.generateUploadUrl` for a one-time URL, `POST` the file straight to it, then
save the returned `storageId` on the event. Queries swap that id for a served URL via
`ctx.storage.getUrl`. Deleting an event deletes its stored image too, so nothing is
orphaned. Pasting an external photo URL still works as an alternative.

### Technologies

| Required | Where it lives in Kulan |
| --- | --- |
| JavaScript | All application code (`src/`, `.jsx`) |
| React.js | React 19 + React Router 7 — components, hooks, routing |
| Node.js | The Vite toolchain and `npm` scripts run on Node |
| Database | Convex — `convex/schema.ts` defines `events`, `rsvps` and the auth tables; queries use indexes, not table scans |
| Multimedia | Image upload and serving through Convex file storage |
| Cybersecurity | Password auth (Convex Auth), server-side authorization on every mutation, no client-supplied user ids, `normalizeId` instead of trusting URL input, upload size/type checks |
| Python | Not used — this is a browser app; a Python service would be a separate deliverable |
| Flutter | Not used — Flutter builds native mobile clients, not React web apps. A Flutter client could read this same Convex backend as a second project |

### First run

```bash
npm install                       # picks up react-router-dom
npx convex dev                    # pushes the new schema + functions
npx convex run seed:demoEvents    # loads the sample events (safe to re-run)
npm run dev
```

`seed:demoEvents` does nothing if events already exist, so it can't create duplicates.
There's also a **Load demo events** button in the home page's empty state.

## State management (Zustand)

Client state lives in a single Zustand store, `src/store/useKulanStore.js`,
created with `create` and holding its actions inside the store. **There is no
provider** — Zustand's `create` returns a hook backed by a module-level store, so
components just import it.

It owns: the event list (mirrored from Convex), the selected event, the search
and location filters, which events have a join request in flight, and the
half-written Create Event form.

```bash
npm test        # 35 store tests
```

Two rules the code follows, both explained in `docs/zustand-store.md`:

- **Convex stays the source of truth.** `EventsSync.jsx` is the only bridge — one
  live query, pushed into the store. Every page then reads from the store instead
  of firing its own query.
- **Never pass an array-building selector to the hook.** Components subscribe to
  raw slices (`events`, `filters`) and derive inside `useMemo`. A selector that
  returns a fresh array each call gives React an unstable snapshot, which Zustand
  v5 flags and which can spin into a render loop.

Filters flow one direction — `URL → store → components` — so a filtered page is
still shareable and survives a refresh, while typing in the header search filters
the Events page live.

Full write-up, including the AI prompts used and what code review changed:
**`docs/zustand-store.md`**.

## Images

The hero clusters and cards load real photos from **Unsplash** (free to use) by URL,
so nothing needs to be bundled. Each photo sits on top of a fallback:

- **Hero people** — a flat SVG illustration on a colored blob.
- **Event / city / article cards** — a colored gradient + emoji.

If a photo URL is ever unavailable, the `<Photo>` component (`src/components/Photo.jsx`)
hides the image on error and the fallback shows through — so the layout never breaks.
This also means that if you open the site fully offline, you'll see the illustrated
fallbacks instead of the photos.

### Swapping in your own photos
Every image URL lives in `src/data.js` (event/city/article cards) or in the blob
configs in `src/components/Hero.jsx`. Replace any `img:` URL with your own — a local
file in `public/` (e.g. `/my-photo.jpg`) or any hosted image — and it just works.

## Structure

- `src/components/` — one component per section (Header, Hero, EventsNear,
  OnlineEvents, JoinBanner, Categories, Cities, HowItWorks, Friendships, Footer)
  plus reusable `EventCard`, `Photo`, `PeopleGroup`, and `Squiggle`.
- `src/pages/` — one component per route (Home, EventDetail, CreateEvent,
  MyEvents, Search, City, NotFound).
- `src/store/` — the Zustand store, its selectors and its tests.
- `src/data.js` — categories, city artwork and the technologies list; the events
  themselves come from Convex.
- `src/index.css` — the full design system (colors, layout, responsive breakpoints).
