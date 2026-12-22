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
  'w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-black focus:border-black focus:outline-none dark:border-zinc-700 dark:text-zinc-50'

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
      className="w-full max-w-sm space-y-4 rounded-xl border border-black/[.08] bg-white p-6 dark:border-white/[.145] dark:bg-zinc-900"
    >
      {FIELDS.map((field) => {
        const inputId = `user-${field.name}`
        return (
          <div key={field.name} className="space-y-1">
            <label htmlFor={inputId} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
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
        className="w-full rounded-md bg-black px-4 py-2 font-medium text-white transition-colors hover:bg-[#383838] dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
      >
        {submitLabel}
      </button>
    </form>
  )
}
