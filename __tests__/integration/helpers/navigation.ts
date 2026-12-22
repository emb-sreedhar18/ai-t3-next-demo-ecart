import { useSyncExternalStore } from 'react'

// In-memory stand-in for next/navigation so the whole app can be driven
// through real route changes inside a jsdom test.
let currentPath = '/login'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return currentPath
}

export function setPath(path: string) {
  currentPath = path
  listeners.forEach((listener) => listener())
}

const router = {
  push: (path: string) => setPath(path),
  replace: (path: string) => setPath(path),
  back: () => {},
  forward: () => {},
  refresh: () => {},
  prefetch: () => {},
}

export function useRouter() {
  return router
}

export function usePathname() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useParams(): { id?: string } {
  const path = usePathname()
  const match = /^\/dashboard\/users\/([^/]+)\/edit$/.exec(path)
  return { id: match?.[1] }
}
