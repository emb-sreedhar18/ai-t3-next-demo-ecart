'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import UserForm from './user-form'
import { useDashboard } from '../hooks/dashboard-context'

export default function EditUserPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { getUser, updateUser, usersLoading } = useDashboard()
  const user = getUser(id)

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-5xl space-y-4">
        <h1 className="text-2xl font-semibold text-blue-900 sm:text-3xl dark:text-slate-100">Edit user</h1>
        <p className="text-slate-600 dark:text-slate-300">{usersLoading ? 'Loading user...' : 'User not found.'}</p>
        <Link href="/dashboard/users" className="inline-flex min-h-11 items-center text-sm font-medium text-blue-700 underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:text-slate-100">
          Back to all users
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-medium text-saffron-700 dark:text-saffron-500">Account management</p>
        <h1 className="mt-1 text-2xl font-semibold text-blue-900 sm:text-3xl dark:text-slate-100">Edit user</h1>
      </div>
      <UserForm
        key={user.id}
        initialValues={{ username: user.username, fullName: user.fullName, email: user.email }}
        submitLabel="Save changes"
        onSubmit={(values) => updateUser(user.id, values)}
        onSuccess={() => router.push('/dashboard/users')}
      />
    </section>
  )
}
