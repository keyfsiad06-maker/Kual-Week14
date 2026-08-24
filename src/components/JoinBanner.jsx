import { Link } from 'react-router-dom'
import { Authenticated, Unauthenticated } from 'convex/react'
import { useAuthDialog } from '../authDialogContext.js'

export default function JoinBanner() {
  const { openSignUp } = useAuthDialog()

  return (
    <section className="join-banner-wrap">
      <div className="container">
        <div className="join-banner">
          <div className="join-blob join-blob--l" />
          <div className="join-blob join-blob--r" />
          <div className="join-avatar join-avatar--1">🧑‍🎤</div>
          <div className="join-avatar join-avatar--2">👩‍💼</div>
          <div className="join-avatar join-avatar--3">🧑‍🍳</div>
          <div className="join-content">
            <h2 className="join-title">Join Kulan</h2>
            <p className="join-sub">
              People use Kulan to meet new people, learn new things, find support,
              get out of their comfort zones, and pursue their passions, together.
              Membership is free.
            </p>

            {/* Signed out → create an account. Signed in → the next useful step. */}
            <Unauthenticated>
              <button className="btn btn-dark btn-lg" onClick={openSignUp}>
                Sign up for free
              </button>
            </Unauthenticated>
            <Authenticated>
              <Link to="/create" className="btn btn-dark btn-lg">
                Create your first event
              </Link>
            </Authenticated>
          </div>
        </div>
      </div>
    </section>
  )
}
