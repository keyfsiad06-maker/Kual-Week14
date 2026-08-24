import { Link } from 'react-router-dom'
import { Authenticated, Unauthenticated } from 'convex/react'
import { useAuthDialog } from '../authDialogContext.js'
import PeopleGroup from './PeopleGroup.jsx'
import Squiggle from './Squiggle.jsx'
import Photo from './Photo.jsx'

const u = (id) =>
  `https://images.unsplash.com/photo-${id}?w=600&q=80&auto=format&fit=crop`

function PhotoBlob({ blob, people, label, labelClass, note, img }) {
  return (
    <div className="photo-blob">
      <svg className="blob-bg" viewBox="0 0 240 180" preserveAspectRatio="none">
        <path d={blob.path} fill={blob.color} />
      </svg>
      {/* SVG illustration acts as the fallback under the real photo */}
      <div className="photo-people">
        <PeopleGroup people={people} />
      </div>
      <Photo src={img} alt={label} className="hero-img" />
      <span className={`hand-label ${labelClass}`}>{label}</span>
      {note && <span className="hand-note">{note}</span>}
    </div>
  )
}

export default function Hero() {
  const { openSignUp } = useAuthDialog()

  const leftTop = {
    blob: { color: '#c9b8f2', path: 'M40,90 C10,60 60,20 120,30 C180,38 235,30 220,90 C210,140 150,160 100,150 C50,140 60,120 40,90 Z' },
    people: [
      { skin: '#e8b98f', hair: '#2b2b2b', hairStyle: 'short', shirt: '#2f6b4f' },
      { skin: '#f0c9a0', hair: '#8a5a2b', hairStyle: 'bun', shirt: '#f4d9d0' },
      { skin: '#c98a5a', hair: '#1f1f1f', hairStyle: 'short', shirt: '#d1a24a' },
    ],
    label: '📍 NEAR YOU',
    labelClass: 'label-purple',
    img: u('1529156069898-49953e39b3ac'),
  }
  const leftBottom = {
    blob: { color: '#f3a9c4', path: 'M40,90 C10,55 70,25 120,35 C175,45 235,40 218,95 C205,145 150,158 95,148 C45,139 62,118 40,90 Z' },
    people: [
      { skin: '#7a4b2b', hair: '#111', hairStyle: 'curly', shirt: '#2f8f7f' },
      { skin: '#e8b98f', hair: '#5b3a1e', hairStyle: 'bun', shirt: '#8a6fc4' },
    ],
    label: 'DANCE CLASS',
    labelClass: 'label-pink',
    note: '🎵',
    img: u('1517457373958-b7bdd4587205'),
  }
  const rightTop = {
    blob: { color: '#f3a9c4', path: 'M40,90 C12,58 65,22 120,32 C178,42 232,38 218,92 C206,142 150,158 98,150 C48,141 60,120 40,90 Z' },
    people: [
      { skin: '#8a5a34', hair: '#151515', hairStyle: 'short', shirt: '#f0f0f0' },
      { skin: '#7a4b2b', hair: '#0f0f0f', hairStyle: 'curly', shirt: '#e0a23c' },
      { skin: '#f0c9a0', hair: '#3a2416', hairStyle: 'bun', shirt: '#d98fa8' },
    ],
    label: 'SPEAKING CLUB',
    labelClass: 'label-pink',
    img: u('1543269865-cbf427effbad'),
  }
  const rightBottom = {
    blob: { color: '#f5d073', path: 'M40,90 C10,58 66,24 120,34 C176,44 234,40 218,94 C205,143 150,157 96,148 C46,140 60,120 40,90 Z' },
    people: [
      { skin: '#e8b98f', hair: '#c9c9c9', hairStyle: 'short', shirt: '#e0932c' },
      { skin: '#7a4b2b', hair: '#0f0f0f', hairStyle: 'short', shirt: '#3d6fa8' },
    ],
    label: '🍽️ EVERY THURSDAY',
    labelClass: 'label-yellow',
    img: u('1511632765486-a01980e01a18'),
  }

  return (
    <section className="hero">
      <div className="hero-cluster hero-cluster--left">
        <PhotoBlob {...leftTop} />
        <Squiggle className="squiggle--left" />
        <PhotoBlob {...leftBottom} />
      </div>

      <div className="hero-content">
        <h1 className="hero-title">
          The <span className="hero-emoji">🧑</span> people platform.
          <br />
          Where <span className="hero-emoji">❤️</span> interests
          <br />
          become <span className="hero-emoji">🤝</span> friendships.
        </h1>
        <p className="hero-sub">
          Whatever your interest, from hiking and reading to networking and skill
          sharing, there are thousands of people who share it on Kulan. Events are
          happening every day—sign up to join the fun.
        </p>
        <Unauthenticated>
          <button className="btn btn-dark btn-lg" onClick={openSignUp}>
            Join Kulan
          </button>
        </Unauthenticated>
        <Authenticated>
          <Link to="/create" className="btn btn-dark btn-lg">Create an event</Link>
        </Authenticated>
      </div>

      <div className="hero-cluster hero-cluster--right">
        <PhotoBlob {...rightTop} />
        <Squiggle className="squiggle--right" />
        <PhotoBlob {...rightBottom} />
      </div>
    </section>
  )
}
