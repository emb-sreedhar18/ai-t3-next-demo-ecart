'use client'

import { useState, type FormEvent } from 'react'
import type { UserInput } from '../types/user'

type UserFormProps = {
  initialValues?: UserInput
  submitLabel: string
  // Returns an error message, or null when the save succeeded.
  onSubmit: (values: UserInput) => string | null
  onSuccess: () => void
}

const EMPTY_VALUES: UserInput = { username: '', fullName: '', email: '' }

const inputClassName =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none transition-colors focus:border-blue-600 focus:ring-2 focus:ring-blue-600/30 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-500 dark:bg-blue-900 dark:text-slate-100'

const FIELDS: { name: keyof UserInput; label: string; type: string }[] = [
  { name: 'username', label: 'Username', type: 'text' },
  { name: 'fullName', label: 'Full name', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
]

export default function UserForm({ initialValues = EMPTY_VALUES, submitLabel, onSubmit, onSuccess }: UserFormProps) {
  const [values, setValues] = useState<UserInput>(initialValues)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = onSubmit(values)
    if (result) {
      setError(result)
      return
    }
    onSuccess()
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-md space-y-5 rounded-2xl border-t-4 border-saffron-500 bg-white p-6 shadow-lg ring-1 ring-slate-200 sm:p-8 dark:bg-blue-900 dark:ring-slate-500"
    >
      {FIELDS.map((field) => {
        const inputId = `user-${field.name}`
        return (
          <div key={field.name} className="space-y-2">
            <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              {field.label}
            </label>
            <input
              id={inputId}
              type={field.type}
              value={values[field.name]}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                setError(null)
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'user-form-error' : undefined}
              className={inputClassName}
            />
          </div>
        )
      })}
      {error && (
        <p id="user-form-error" role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <button
        type="submit"
        className="min-h-11 w-full rounded-lg bg-blue-700 px-4 py-2 font-medium text-white transition-colors motion-reduce:transition-none hover:bg-blue-900 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {submitLabel}
      </button>
    </form>
  )
}
