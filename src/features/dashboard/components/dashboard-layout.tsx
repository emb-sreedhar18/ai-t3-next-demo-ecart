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
            className={`block w-full rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
              active
                ? 'bg-zinc-100 text-black dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'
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
      <div className="flex min-h-screen w-full flex-col bg-zinc-50 font-sans dark:bg-black">
        <header className="flex w-full items-center justify-between border-b border-black/[.08] bg-white px-6 py-4 dark:border-white/[.145] dark:bg-zinc-900">
          <span className="text-xl font-bold text-black dark:text-zinc-50">Demo</span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Log out
          </button>
        </header>
        <div className="flex flex-1">
          <aside className="w-56 shrink-0 space-y-1 border-r border-black/[.08] bg-white p-4 dark:border-white/[.145] dark:bg-zinc-900">
            <Suspense fallback={null}>
              <DashboardNav />
            </Suspense>
          </aside>
          <main className="min-w-0 flex-1 space-y-6 p-6">{children}</main>
        </div>
      </div>
    </DashboardProvider>
  )
}
