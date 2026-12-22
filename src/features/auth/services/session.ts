const SESSION_KEY = 'demo-session-user'

// Client-only: the session lives in sessionStorage, so these must not run during server rendering.
export function getSessionUser(): string | null {
  return window.sessionStorage.getItem(SESSION_KEY)
}

export function setSessionUser(username: string): void {
  window.sessionStorage.setItem(SESSION_KEY, username)
}

export function clearSessionUser(): void {
  window.sessionStorage.removeItem(SESSION_KEY)
}
