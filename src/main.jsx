import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { ConvexReactClient } from 'convex/react'
import { ConvexAuthProvider } from '@convex-dev/auth/react'
import './index.css'
import App from './App.jsx'

// VITE_CONVEX_URL is written to .env.local automatically by `npx convex dev`.
const address = import.meta.env.VITE_CONVEX_URL
if (!address) {
  // eslint-disable-next-line no-console
  console.warn(
    'VITE_CONVEX_URL is not set. Run `npx convex dev` to connect the backend.',
  )
}
const convex = new ConvexReactClient(address || 'https://placeholder.convex.cloud')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ConvexAuthProvider client={convex}>
      {/* BrowserRouter gives us real URLs like /events/<id>, so a card can be
          opened, bookmarked, refreshed and shared. */}
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ConvexAuthProvider>
  </StrictMode>,
)
