import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'

/** Lets a signed-in user change their password without a reset email. */
export function ChangePasswordForm({ email }: { email: string }) {
  const [current, setCurrent] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const changePassword = async (): Promise<string | null> => {
    if (password !== confirm) return 'New passwords do not match.'

    // Supabase only checks the current password itself if a project setting
    // is on, so confirm it here before changing anything.
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: current,
    })
    if (signInError) {
      return signInError.code === 'invalid_credentials'
        ? 'Your current password is not correct.'
        : signInError.message
    }

    const { error: updateError } = await supabase.auth.updateUser({
      password,
      current_password: current,
    })
    return updateError?.message ?? null
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)

    const problem = await changePassword()

    setSaving(false)
    if (problem) {
      setError(problem)
      return
    }
    setCurrent('')
    setPassword('')
    setConfirm('')
    setSaved(true)
  }

  return (
    <section className="password-section">
      <h2>Change password</h2>
      <form onSubmit={handleSubmit} className="profile-form">
        <label>
          Current password
          <input
            type="password"
            required
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <label>
          New password
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            required
            minLength={6}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="profile-form-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Change password'}
          </button>
          {saved && <span className="save-confirmation">Password changed</span>}
        </div>
      </form>
    </section>
  )
}
