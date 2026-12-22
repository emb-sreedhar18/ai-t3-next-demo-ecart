'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { login } from '../services/login-service'
import { setSessionUser } from '../services/session'

type Errors = {
  username?: string
  password?: string
}

export default function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  function validate(): Errors {
    const next: Errors = {}
    if (!username.trim()) next.username = 'Username is required.'
    if (!password) next.password = 'Password is required.'
    return next
  }

  // Validates the form, then posts the credentials to /api/login and opens the dashboard on success.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus(null)
      return
    }

    setIsSubmitting(true)
    setStatus(null)
    try {
      const response = await login(username.trim(), password)
      if (response.ok) {
        const data: { username: string } = await response.json()
        setSessionUser(data.username)
        router.replace('/dashboard')
        return
      }
      const data: { error?: string } = await response.json().catch(() => ({}))
      setStatus(data.error ?? 'Login failed. Please try again.')
    } catch {
      setStatus('Could not reach the server. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-zinc-50 p-6 font-sans dark:bg-black">
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-sm space-y-6 rounded-xl border border-black/[.08] bg-white p-8 shadow-sm dark:border-white/[.145] dark:bg-zinc-900"
    >
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Log in</h1>

      <div className="space-y-1">
        <label htmlFor="username" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={errors.username ? 'username-error' : undefined}
          className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-black focus:border-black focus:outline-none dark:border-zinc-700 dark:text-zinc-50"
        />
        {errors.username && (
          <p id="username-error" className="text-sm text-red-600">
            {errors.username}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-black focus:border-black focus:outline-none dark:border-zinc-700 dark:text-zinc-50"
        />
        {errors.password && (
          <p id="password-error" className="text-sm text-red-600">
            {errors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-md bg-black px-4 py-2 font-medium text-white transition-colors hover:bg-[#383838] disabled:opacity-60 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
      >
        {isSubmitting ? 'Logging in...' : 'Log in'}
      </button>

      {status && (
        <p aria-live="polite" className="text-sm text-red-600">
          {status}
        </p>
      )}
    </form>
    </div>
  )
}
