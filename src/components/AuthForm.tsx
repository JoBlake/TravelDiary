import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Mode = 'sign-in' | 'sign-up' | 'forgot'
type Status = 'idle' | 'submitting' | 'check-email' | 'reset-sent'

export function AuthForm() {
  const [mode, setMode] = useState<Mode>('sign-in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('idle')

  const switchMode = () => {
    setMode((m) => (m === 'sign-in' ? 'sign-up' : 'sign-in'))
    setError(null)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setStatus('submitting')

    if (mode === 'forgot') {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (error) {
        setError(error.message)
        setStatus('idle')
      } else {
        setStatus('reset-sent')
      }
    } else if (mode === 'sign-in') {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) {
        setError(error.message)
        setStatus('idle')
      }
      // On success, AuthProvider's onAuthStateChange updates the app.
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: displayName ? { display_name: displayName } : undefined,
        },
      })
      if (error) {
        setError(error.message)
        setStatus('idle')
      } else if (data.session) {
        // Email confirmation is off for this project; already signed in.
      } else {
        setStatus('check-email')
      }
    }
  }

  if (status === 'reset-sent') {
    return (
      <div className="auth-form">
        <h1>Check your email</h1>
        <p>
          If an account exists for <strong>{email}</strong>, we sent a link to
          reset your password. Click it to choose a new one.
        </p>
        <button
          type="button"
          onClick={() => {
            setMode('sign-in')
            setStatus('idle')
          }}
        >
          Back to sign in
        </button>
      </div>
    )
  }

  if (status === 'check-email') {
    return (
      <div className="auth-form">
        <h1>Check your email</h1>
        <p>
          We sent a confirmation link to <strong>{email}</strong>. Click it,
          then come back and sign in.
        </p>
        <button
          type="button"
          onClick={() => {
            setMode('sign-in')
            setStatus('idle')
          }}
        >
          Back to sign in
        </button>
      </div>
    )
  }

  return (
    <div className="auth-form">
      <h1>
        {mode === 'sign-in'
          ? 'Sign in'
          : mode === 'sign-up'
            ? 'Create an account'
            : 'Reset your password'}
      </h1>
      {mode === 'forgot' && (
        <p>Enter your email and we'll send you a link to reset your password.</p>
      )}
      <form onSubmit={handleSubmit}>
        {mode === 'sign-up' && (
          <label>
            Display name
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              autoComplete="nickname"
            />
          </label>
        )}
        <label>
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        {mode !== 'forgot' && (
        <label>
          Password
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
          />
        </label>
        )}
        {error && <p className="form-error">{error}</p>}
        <button type="submit" disabled={status === 'submitting'}>
          {status === 'submitting'
            ? 'Please wait…'
            : mode === 'sign-in'
              ? 'Sign in'
              : mode === 'sign-up'
                ? 'Sign up'
                : 'Send reset link'}
        </button>
      </form>
      {mode === 'sign-in' && (
        <button
          type="button"
          className="auth-switch"
          onClick={() => {
            setMode('forgot')
            setError(null)
          }}
        >
          Forgot your password?
        </button>
      )}
      <button
        type="button"
        className="auth-switch"
        onClick={mode === 'forgot' ? () => setMode('sign-in') : switchMode}
      >
        {mode === 'sign-in'
          ? "Don't have an account? Sign up"
          : mode === 'sign-up'
            ? 'Already have an account? Sign in'
            : 'Back to sign in'}
      </button>
    </div>
  )
}
