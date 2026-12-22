'use client'

import Link from 'next/link'
import { useDashboard } from '../hooks/dashboard-context'

const actionButtonClassName =
  'rounded-md border border-zinc-300 px-2.5 py-1 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800'

export default function AllUsersPage() {
  const { users, usersLoading, usersError, deleteUser, toggleUserActive } = useDashboard()

  return (
    <>
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">All users</h1>
      {usersLoading ? (
        <p className="rounded-xl border border-black/[.08] bg-white px-4 py-3 text-zinc-600 dark:border-white/[.145] dark:bg-zinc-900 dark:text-zinc-400">
          Loading users...
        </p>
      ) : usersError ? (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          Could not load users: {usersError}
        </p>
      ) : users.length === 0 ? (
        <p className="rounded-xl border border-black/[.08] bg-white px-4 py-3 text-zinc-600 dark:border-white/[.145] dark:bg-zinc-900 dark:text-zinc-400">
          No users yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-900">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">Full name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[.08] dark:divide-white/[.145]">
              {users.map((user) => (
                <tr key={user.id} className="text-zinc-800 dark:text-zinc-200">
                  <td className="px-4 py-3 font-medium">{user.username}</td>
                  <td className="px-4 py-3">{user.fullName}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        user.active
                          ? 'rounded-full bg-green-100 px-2 py-0.5 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                          : 'rounded-full bg-zinc-200 px-2 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                      }
                    >
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/dashboard/users/${user.id}/edit`} className={actionButtonClassName}>
                        Edit
                      </Link>
                      <button type="button" onClick={() => toggleUserActive(user.id)} className={actionButtonClassName}>
                        {user.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete ${user.username}?`)) deleteUser(user.id)
                        }}
                        className="rounded-md border border-red-300 px-2.5 py-1 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
