import Hero from '../components/Hero.jsx'
import EventsNear from '../components/EventsNear.jsx'
import OnlineEvents from '../components/OnlineEvents.jsx'
import JoinBanner from '../components/JoinBanner.jsx'
import Categories from '../components/Categories.jsx'
import Cities from '../components/Cities.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import Technologies from '../components/Technologies.jsx'
import Friendships from '../components/Friendships.jsx'

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="container">
        <EventsNear />
        <OnlineEvents />
      </div>
      <JoinBanner />
      <div className="container">
        <Categories />
        <Cities />
        <HowItWorks />
        <Technologies />
        <Friendships />
      </div>
    </>
  )
}
