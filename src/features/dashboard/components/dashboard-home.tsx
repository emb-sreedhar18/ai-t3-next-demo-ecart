'use client'

import { useDashboard } from '../../users/hooks/dashboard-context'

export default function DashboardHomePage() {
  const { username } = useDashboard()

  return (
    <>
      <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Dashboard</h1>
      <p className="text-zinc-700 dark:text-zinc-300">Welcome, {username}.</p>
    </>
  )
}
