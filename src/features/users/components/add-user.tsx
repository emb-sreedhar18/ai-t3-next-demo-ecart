'use client'

import { useRouter } from 'next/navigation'
import UserForm from './user-form'
import { useDashboard } from '../hooks/dashboard-context'

export default function AddUserPage() {
  const router = useRouter()
  const { addUser } = useDashboard()

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-medium text-saffron-700 dark:text-saffron-500">Account management</p>
        <h1 className="mt-1 text-2xl font-semibold text-blue-900 sm:text-3xl dark:text-slate-100">Add users</h1>
      </div>
      <UserForm
        submitLabel="Add user"
        onSubmit={addUser}
        onSuccess={() => router.push('/dashboard/users')}
      />
    </section>
  )
}
