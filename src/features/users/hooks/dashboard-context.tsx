'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { fetchUsers } from '../services/user-service'
import type { User, UserInput } from '../types/user'
import { normalize, toUser, validateUserInput } from '../utils/users'

export type { User, UserInput } from '../types/user'
export { validateUserInput } from '../utils/users'

type DashboardContextValue = {
  username: string
  users: User[]
  usersLoading: boolean
  usersError: string | null
  getUser: (id: string) => User | undefined
  // Add and update return an error message, or null on success.
  addUser: (input: UserInput) => string | null
  updateUser: (id: string, input: UserInput) => string | null
  deleteUser: (id: string) => void
  toggleUserActive: (id: string) => void
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({ username, children }: { username: string; children: ReactNode }) {
  // Users live in memory; they are loaded once from the users list endpoint.
  const [users, setUsers] = useState<User[]>([])
  const [usersLoading, setUsersLoading] = useState(true)
  const [usersError, setUsersError] = useState<string | null>(null)
  const nextId = useRef(1)

  useEffect(() => {
    const controller = new AbortController()
    async function loadUsers() {
      try {
        const apiUsers = await fetchUsers(controller.signal)
        const loaded = apiUsers.map((apiUser, index) => toUser(apiUser, String(index + 1)))
        nextId.current = loaded.length + 1
        setUsers(loaded)
        setUsersError(null)
      } catch (error) {
        if (controller.signal.aborted) return
        setUsersError(error instanceof Error ? error.message : 'Could not load users.')
      } finally {
        if (!controller.signal.aborted) setUsersLoading(false)
      }
    }
    loadUsers()
    return () => controller.abort()
  }, [])

  function getUser(id: string): User | undefined {
    return users.find((user) => user.id === id)
  }

  function addUser(input: UserInput): string | null {
    const error = validateUserInput(input, users)
    if (error) return error
    const id = String(nextId.current++)
    setUsers((prev) => [...prev, { id, active: true, ...normalize(input) }])
    return null
  }

  function updateUser(id: string, input: UserInput): string | null {
    const error = validateUserInput(input, users, id)
    if (error) return error
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, ...normalize(input) } : user)))
    return null
  }

  function deleteUser(id: string) {
    setUsers((prev) => prev.filter((user) => user.id !== id))
  }

  function toggleUserActive(id: string) {
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, active: !user.active } : user)))
  }

  return (
    <DashboardContext.Provider
      value={{ username, users, usersLoading, usersError, getUser, addUser, updateUser, deleteUser, toggleUserActive }}
    >
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard(): DashboardContextValue {
  const context = useContext(DashboardContext)
  if (!context) throw new Error('useDashboard must be used within DashboardProvider')
  return context
}
