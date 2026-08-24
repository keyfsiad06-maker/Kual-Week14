import { createContext, useContext } from 'react'

// The context and its hook live in their own (non-component) file so React
// Fast Refresh keeps working — a file that exports both a component and a
// plain function loses hot reloading.
export const AuthDialogContext = createContext(null)

/**
 * Gives any component the ability to pop the sign-in / sign-up modal:
 *
 *     const { openSignIn, openSignUp } = useAuthDialog()
 */
export function useAuthDialog() {
  const context = useContext(AuthDialogContext)
  if (!context) {
    throw new Error('useAuthDialog must be used inside <AuthDialogProvider>')
  }
  return context
}
