'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Suspense, useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { DashboardProvider } from '../../users/hooks/dashboard-context'
import { clearSessionUser, getSessionUser } from '../../auth/services/session'

const navItems = [
  { href: '/dashboard/users', label: 'All users' },
  { href: '/dashboard/users/add', label: 'Add users' },
]

// sessionStorage never changes underneath this tab, so there is nothing to subscribe to.
const subscribeToSession = () => () => {}

// Reads the pathname in its own component so the layout can stay prerenderable behind Suspense.
function DashboardNav() {
  const pathname = usePathname()

  return (
    <>
      {navItems.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              active
                ? 'bg-blue-50 text-blue-900 dark:bg-blue-900 dark:text-slate-100'
                : 'text-slate-700 hover:bg-saffron-50 hover:text-blue-900 dark:text-slate-300 dark:hover:bg-blue-900 dark:hover:text-slate-100'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </>
  )
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const username = useSyncExternalStore(subscribeToSession, getSessionUser, () => null)

  useEffect(() => {
    if (!getSessionUser()) router.replace('/login')
  }, [router])

  function handleLogout() {
    clearSessionUser()
    router.replace('/login')
  }

  if (!username) return null

  return (
    <DashboardProvider username={username}>
      <div className="flex min-h-screen w-full flex-col bg-blue-50 font-sans dark:bg-blue-900">
        <header className="flex min-h-16 w-full items-center justify-between border-b border-saffron-500 bg-white px-4 py-3 sm:px-6 dark:border-saffron-500 dark:bg-blue-900">
          <Link href="/dashboard" className="text-xl font-bold text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-slate-100">
            next_ecart
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-blue-700 transition-colors motion-reduce:transition-none hover:bg-saffron-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:border-slate-500 dark:text-slate-100 dark:hover:bg-blue-900"
          >
            Log out
          </button>
        </header>
        <div className="flex flex-1 flex-col md:flex-row">
          <aside className="border-b border-slate-200 bg-white px-4 py-3 md:w-56 md:shrink-0 md:border-r md:border-b-0 md:p-4 dark:border-slate-500 dark:bg-blue-900">
            <nav aria-label="Dashboard navigation" className="flex gap-2 md:flex-col">
              <Suspense fallback={null}>
                <DashboardNav />
              </Suspense>
            </nav>
          </aside>
          <main className="min-w-0 flex-1 space-y-6 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </DashboardProvider>
  )
}
