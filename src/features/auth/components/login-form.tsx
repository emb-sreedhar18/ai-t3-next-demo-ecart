'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import Toast from '../../../components/toast'
import { useToast } from '../../../hooks/use-toast'
import { login } from '../services/login-service'
import { setSessionUser } from '../services/session'

type Errors = {
  username?: string
  password?: string
}

export default function LoginForm() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const { toast, showToast, dismissToast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  function validate(): Errors {
    const next: Errors = {}
    if (!username.trim()) next.username = 'Username is required.'
    if (!password) next.password = 'Password is required.'
    return next
  }

  function validateField(field: keyof Errors) {
    const next = validate()
    setErrors((current) => ({
      ...current,
      [field]: next[field],
    }))
  }

  // Validates the form, then posts the credentials to /api/login and opens the dashboard on success.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      dismissToast()
      return
    }

    setIsSubmitting(true)
    dismissToast()
    try {
      const response = await login(username.trim(), password)
      if (response.ok) {
        const data: { username: string } = await response.json()
        setSessionUser(data.username)
        router.replace('/dashboard')
        return
      }
      if (response.status === 401) {
        showToast('Incorrect username or password.', 'error', null)
      } else {
        showToast('Login failed. Please try again.', 'error', null)
      }
    } catch {
      showToast('Could not reach the server. Please try again.', 'error', null)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-sm space-y-6 rounded-2xl border-t-4 border-saffron-500 bg-white p-6 shadow-lg ring-1 ring-slate-200 sm:max-w-md sm:p-8 dark:bg-blue-900 dark:ring-blue-900 dark:text-slate-100"
    >
      <h1 className="text-2xl font-semibold text-blue-900 dark:text-slate-100">Log in</h1>

      <div className="space-y-2">
        <label htmlFor="username" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onBlur={() => validateField('username')}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={errors.username ? 'username-error' : undefined}
          className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none transition-colors focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-500 dark:bg-blue-900 dark:text-slate-100"
        />
        {errors.username && (
          <p id="username-error" className="text-sm text-red-600 dark:text-red-400">
            {errors.username}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => validateField('password')}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-20 text-slate-950 outline-none transition-colors focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-500 dark:bg-blue-900 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 min-h-11 px-3 text-sm font-medium text-blue-700 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-blue-600 dark:text-slate-100"
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
        {errors.password && (
          <p id="password-error" className="text-sm text-red-600 dark:text-red-400">
            {errors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="min-h-11 w-full rounded-lg bg-blue-700 px-4 py-2 font-medium text-white transition-colors motion-reduce:transition-none hover:bg-blue-900 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Signing in...' : 'Log in'}
      </button>

      <Toast toast={toast} onDismiss={dismissToast} />
    </form>
  )
}
