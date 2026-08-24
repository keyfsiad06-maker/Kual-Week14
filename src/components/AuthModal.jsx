import { useState } from 'react'
import { useAuthActions } from '@convex-dev/auth/react'

// Sign in / Sign up modal backed by Convex Auth's Password provider.
export default function AuthModal({ flow, onClose, onSwitch }) {
  const { signIn } = useAuthActions()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const isSignUp = flow === 'signUp'

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const formData = new FormData(e.currentTarget)
    formData.set('flow', isSignUp ? 'signUp' : 'signIn')
    try {
      await signIn('password', formData)
      onClose()
    } catch {
      setError(
        isSignUp
          ? 'Could not create that account. Try a different email or a stronger password.'
          : 'Wrong email or password. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-overlay" onClick={onClose}>
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="auth-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="auth-brand">
          <span className="logo-mark">K</span>
          <span className="logo-text">Kulan</span>
        </div>

        <h2 className="auth-title">
          {isSignUp ? 'Sign up' : 'Welcome back'}
        </h2>
        <p className="auth-subtitle">
          {isSignUp
            ? 'Create an account to join events and meet your people.'
            : 'Log in to continue to Kulan.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignUp && (
            <input
              className="auth-input"
              name="name"
              type="text"
              placeholder="Name"
              autoComplete="name"
            />
          )}
          <input
            className="auth-input"
            name="email"
            type="email"
            placeholder="Email"
            autoComplete="email"
            required
          />
          <input
            className="auth-input"
            name="password"
            type="password"
            placeholder="Password"
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            required
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            className="btn btn-dark btn-lg auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Please wait…' : isSignUp ? 'Sign up' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignUp ? 'Already a member?' : 'Not a member yet?'}{' '}
          <button
            type="button"
            className="auth-link"
            onClick={() => onSwitch(isSignUp ? 'signIn' : 'signUp')}
          >
            {isSignUp ? 'Log in' : 'Sign up'}
          </button>
        </p>
      </div>
    </div>
  )
}
