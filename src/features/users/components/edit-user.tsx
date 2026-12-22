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
      <>
        <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Edit user</h1>
        <p className="text-zinc-600 dark:text-zinc-400">{usersLoading ? 'Loading user...' : 'User not found.'}</p>
        <Link href="/dashboard/users" className="text-sm font-medium text-black underline dark:text-zinc-50">
          Back to all users
        </Link>
      </>
    )
  }

  return (
    <>
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Edit user</h1>
      <UserForm
        key={user.id}
        initialValues={{ username: user.username, fullName: user.fullName, email: user.email }}
        submitLabel="Save changes"
        onSubmit={(values) => updateUser(user.id, values)}
        onSuccess={() => router.push('/dashboard/users')}
      />
    </>
  )
}
