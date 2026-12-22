import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import {
  DashboardProvider,
  useDashboard,
  validateUserInput,
  type User,
  type UserInput,
} from '../hooks/dashboard-context'

const API_USERS = {
  users: [
    { firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.sharma@example.com', phone: '+91 1' },
    { firstName: 'Priya', lastName: 'Nair', email: 'priya.nair@example.com', phone: '+91 2' },
  ],
}

function wrapper({ children }: { children: ReactNode }) {
  return <DashboardProvider username="admin">{children}</DashboardProvider>
}

async function renderLoadedDashboard() {
  const hook = renderHook(() => useDashboard(), { wrapper })
  await waitFor(() => expect(hook.result.current.usersLoading).toBe(false))
  return hook
}

describe('validateUserInput', () => {
  const existing: User[] = [
    { id: '1', username: 'aarav.sharma', fullName: 'Aarav Sharma', email: 'a@example.com', active: true },
  ]
  const valid: UserInput = { username: 'new.user', fullName: 'New User', email: 'new@example.com' }

  it('returns null for valid input', () => {
    expect(validateUserInput(valid, existing)).toBeNull()
  })

  it('requires a username, full name, and a well-formed email', () => {
    expect(validateUserInput({ ...valid, username: '  ' }, existing)).toBe('Username is required.')
    expect(validateUserInput({ ...valid, fullName: '' }, existing)).toBe('Full name is required.')
    expect(validateUserInput({ ...valid, email: 'not-an-email' }, existing)).toBe('Enter a valid email address.')
  })

  it('rejects a username that already exists, ignoring case', () => {
    expect(validateUserInput({ ...valid, username: 'AARAV.SHARMA' }, existing)).toBe('That username already exists.')
  })

  it('allows a user to keep their own username when editing', () => {
    expect(validateUserInput({ ...valid, username: 'aarav.sharma' }, existing, '1')).toBeNull()
  })
})

describe('DashboardProvider', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify(API_USERS), { status: 200 }))
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('loads users from /api/users and maps them to dashboard users', async () => {
    const { result } = await renderLoadedDashboard()

    expect(fetchMock).toHaveBeenCalledWith('/api/users', expect.objectContaining({ signal: expect.anything() }))
    expect(result.current.usersError).toBeNull()
    expect(result.current.users).toEqual([
      {
        id: '1',
        username: 'aarav.sharma',
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@example.com',
        active: true,
      },
      {
        id: '2',
        username: 'priya.nair',
        fullName: 'Priya Nair',
        email: 'priya.nair@example.com',
        active: true,
      },
    ])
  })

  it('exposes an error when the users request fails', async () => {
    fetchMock.mockResolvedValue(new Response('fail', { status: 500 }))

    const { result } = await renderLoadedDashboard()

    expect(result.current.usersError).toBe('Request failed with status 500')
    expect(result.current.users).toEqual([])
  })

  it('adds a user with a new id and rejects duplicate usernames', async () => {
    const { result } = await renderLoadedDashboard()

    let error: string | null = 'unset'
    act(() => {
      error = result.current.addUser({ username: 'kabir', fullName: 'Kabir Singh', email: 'kabir@example.com' })
    })
    expect(error).toBeNull()
    expect(result.current.users.map((u) => u.id)).toEqual(['1', '2', '3'])

    act(() => {
      error = result.current.addUser({ username: 'PRIYA.NAIR', fullName: 'Dup', email: 'dup@example.com' })
    })
    expect(error).toBe('That username already exists.')
    expect(result.current.users).toHaveLength(3)
  })

  it('toggles active state and deletes users', async () => {
    const { result } = await renderLoadedDashboard()

    act(() => result.current.toggleUserActive('1'))
    expect(result.current.getUser('1')?.active).toBe(false)

    act(() => result.current.deleteUser('2'))
    expect(result.current.getUser('2')).toBeUndefined()
    expect(result.current.users).toHaveLength(1)
  })
})

describe('useDashboard', () => {
  it('throws when used outside DashboardProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useDashboard())).toThrow('useDashboard must be used within DashboardProvider')

    consoleError.mockRestore()
  })
})
