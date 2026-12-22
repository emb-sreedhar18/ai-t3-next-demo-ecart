import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DashboardLayout from '../components/dashboard-layout'
import DashboardHomePage from '../components/dashboard-home'
import { setSessionUser, getSessionUser } from '../../auth/services/session'

const replace = vi.fn()
let pathname = '/dashboard/users'
vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => pathname,
}))

describe('DashboardLayout', () => {
  beforeEach(() => {
    pathname = '/dashboard/users'
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{"users":[]}', { status: 200 })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
    window.sessionStorage.clear()
  })

  it('redirects to the login page and renders nothing without a session', () => {
    const { container } = render(
      <DashboardLayout>
        <p>secret content</p>
      </DashboardLayout>,
    )

    expect(replace).toHaveBeenCalledWith('/login')
    expect(container.textContent).toBe('')
  })

  it('renders navigation and children when a session exists', async () => {
    setSessionUser('admin')

    render(
      <DashboardLayout>
        <DashboardHomePage />
      </DashboardLayout>,
    )

    expect(screen.getByRole('link', { name: 'All users' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Add users' })).toBeTruthy()
    expect(screen.getByText('Welcome, admin.')).toBeTruthy()
    expect(replace).not.toHaveBeenCalled()
  })

  it('marks the link for the current path as the active page', () => {
    pathname = '/dashboard/users/add'
    setSessionUser('admin')

    render(
      <DashboardLayout>
        <p>content</p>
      </DashboardLayout>,
    )

    expect(screen.getByRole('link', { name: 'Add users' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: 'All users' }).getAttribute('aria-current')).toBeNull()
  })

  it('clears the session and returns to login on log out', async () => {
    setSessionUser('admin')
    render(
      <DashboardLayout>
        <p>content</p>
      </DashboardLayout>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(getSessionUser()).toBeNull()
    expect(replace).toHaveBeenCalledWith('/login')
  })
})
