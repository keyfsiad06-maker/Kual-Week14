import { useState, useCallback } from 'react'
import { AuthDialogContext } from './authDialogContext.js'
import AuthModal from './components/AuthModal.jsx'

/**
 * Holds the sign-in modal once, at the top of the tree, so any page can open it.
 * Without this the modal state would be trapped inside Header and the Join
 * button on an event page would have no way to reach it.
 */
export function AuthDialogProvider({ children }) {
  const [flow, setFlow] = useState(null) // 'signIn' | 'signUp' | null

  const openSignIn = useCallback(() => setFlow('signIn'), [])
  const openSignUp = useCallback(() => setFlow('signUp'), [])
  const close = useCallback(() => setFlow(null), [])

  return (
    <AuthDialogContext.Provider value={{ openSignIn, openSignUp, close }}>
      {children}
      {flow && <AuthModal flow={flow} onClose={close} onSwitch={setFlow} />}
    </AuthDialogContext.Provider>
  )
}
