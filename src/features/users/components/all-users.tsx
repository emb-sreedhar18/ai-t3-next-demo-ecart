'use client'

import Link from 'next/link'
import { useDashboard } from '../hooks/dashboard-context'

const actionButtonClassName =
  'inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-blue-700 transition-colors motion-reduce:transition-none hover:bg-saffron-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-500 dark:text-slate-100 dark:hover:bg-blue-900'

export default function AllUsersPage() {
  const { users, usersLoading, usersError, deleteUser, toggleUserActive } = useDashboard()

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-saffron-700 dark:text-saffron-500">Account management</p>
          <h1 className="mt-1 text-2xl font-semibold text-blue-900 sm:text-3xl dark:text-slate-100">All users</h1>
        </div>
        <Link href="/dashboard/users/add" className="inline-flex min-h-11 items-center rounded-lg bg-saffron-500 px-4 py-2 text-sm font-medium text-slate-900 transition-colors motion-reduce:transition-none hover:bg-saffron-600 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
          Add user
        </Link>
      </div>
      {usersLoading ? (
        <p className="rounded-2xl bg-white px-4 py-6 text-slate-600 ring-1 ring-slate-200 dark:bg-blue-900 dark:text-slate-300 dark:ring-slate-500">
          Loading users...
        </p>
      ) : usersError ? (
        <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          Could not load users: {usersError}
        </p>
      ) : users.length === 0 ? (
        <p className="rounded-2xl bg-white px-4 py-6 text-slate-600 ring-1 ring-slate-200 dark:bg-blue-900 dark:text-slate-300 dark:ring-slate-500">
          No users yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 dark:bg-blue-900 dark:ring-slate-500">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-500 dark:text-slate-300">
              <tr>
                <th className="px-4 py-3 font-medium">Username</th>
                <th className="px-4 py-3 font-medium">Full name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-500">
              {users.map((user) => (
                <tr key={user.id} className="text-slate-800 dark:text-slate-200">
                  <td className="px-4 py-3 font-medium">{user.username}</td>
                  <td className="px-4 py-3">{user.fullName}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        user.active
                          ? 'rounded-full bg-green-100 px-2 py-0.5 text-green-800 dark:bg-green-900/40 dark:text-green-300'
                          : 'rounded-full bg-slate-200 px-2 py-0.5 text-slate-700 dark:bg-slate-700 dark:text-slate-100'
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
                        className="min-h-11 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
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
    </section>
  )
}
