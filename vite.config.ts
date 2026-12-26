import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const requiredVars = [
  'VITE_SUPABASE_URL',
  'VITE_SUPABASE_ANON_KEY',
  'VITE_GOOGLE_MAPS_API_KEY',
]

// Without these the site builds but shows a blank page, so stop the hosted
// build instead. Reports names and problems only, never values.
function checkHostedVars() {
  const problems = requiredVars.flatMap((name) => {
    const value = process.env[name]
    if (value === undefined) return [`${name}: not set`]
    if (value.trim() === '') return [`${name}: empty`]
    if (/^["']|["']$|^\s|\s$/.test(value))
      return [`${name}: has quotes or spaces around the value`]
    return []
  })
  if (problems.length === 0) return

  const lookalikes = Object.keys(process.env)
    .filter((name) => /vite|supa|google/i.test(name) && !requiredVars.includes(name))
    .map((name) => JSON.stringify(name))
  throw new Error(
    [
      'Fix these in Cloudflare under Settings > Variables and Secrets:',
      ...problems.map((p) => `  - ${p}`),
      `Similar names found: ${lookalikes.join(', ') || 'none'}`,
    ].join('\n'),
  )
}

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  // CF_PAGES is set by Cloudflare Pages builds only.
  if (command === 'build' && process.env.CF_PAGES) checkHostedVars()
  return { plugins: [react()] }
})
