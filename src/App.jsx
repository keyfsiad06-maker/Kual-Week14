import { Routes, Route } from 'react-router-dom'
import { AuthDialogProvider } from './AuthDialog.jsx'
import EventsSync from './components/EventsSync.jsx'
import Header from './components/Header.jsx'
import NoticeBar from './components/NoticeBar.jsx'
import Footer from './components/Footer.jsx'
import HomePage from './pages/HomePage.jsx'
import EventsPage from './pages/EventsPage.jsx'
import EventDetailPage from './pages/EventDetailPage.jsx'
import CreateEventPage from './pages/CreateEventPage.jsx'
import MyEventsPage from './pages/MyEventsPage.jsx'
import RegisteredEventsPage from './pages/RegisteredEventsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import TechnologiesPage from './pages/TechnologiesPage.jsx'
import SearchPage from './pages/SearchPage.jsx'
import CityPage from './pages/CityPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'

export default function App() {
  return (
    <AuthDialogProvider>
      {/* Headless: keeps the Zustand store in step with Convex. Zustand needs
          no provider, so this is the only extra element the store adds. */}
      <EventsSync />

      <div className="page">
        <Header />
        <NoticeBar />
        <main>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/events/:eventId" element={<EventDetailPage />} />
            <Route path="/create" element={<CreateEventPage />} />
            <Route path="/my-events" element={<MyEventsPage />} />
            <Route path="/registered" element={<RegisteredEventsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/technologies" element={<TechnologiesPage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/city/:city" element={<CityPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </AuthDialogProvider>
  )
}
