'use client'

import { useRouter } from 'next/navigation'
import UserForm from './user-form'
import { useDashboard } from '../hooks/dashboard-context'

export default function AddUserPage() {
  const router = useRouter()
  const { addUser } = useDashboard()

  return (
    <>
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Add users</h1>
      <UserForm
        submitLabel="Add user"
        onSubmit={addUser}
        onSuccess={() => router.push('/dashboard/users')}
      />
    </>
  )
}
