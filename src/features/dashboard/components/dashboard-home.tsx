'use client'

import { useDashboard } from '../../users/hooks/dashboard-context'

export default function DashboardHomePage() {
  const { username } = useDashboard()

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-medium text-saffron-700 dark:text-saffron-500">Account overview</p>
        <h1 className="mt-1 text-2xl font-semibold text-blue-900 sm:text-3xl dark:text-slate-100">Dashboard</h1>
      </div>
      <div className="rounded-2xl border-t-4 border-saffron-500 bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8 dark:bg-blue-900 dark:ring-slate-500">
        <p className="text-sm text-slate-500 dark:text-slate-300">Signed in as</p>
        <p className="mt-1 text-lg font-semibold text-blue-900 dark:text-slate-100">{username}</p>
        <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">Welcome, {username}.</p>
      </div>
    </section>
  )
}
