import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import AllUsersPage from '../components/all-users'
import { DashboardProvider } from '../hooks/dashboard-context'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const API_USERS = {
  users: [
    { firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.sharma@example.com', phone: '+91 1' },
    { firstName: 'Priya', lastName: 'Nair', email: 'priya.nair@example.com', phone: '+91 2' },
  ],
}

function renderPage() {
  return render(
    <DashboardProvider username="admin">
      <AllUsersPage />
    </DashboardProvider>,
  )
}

describe('AllUsersPage', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(API_USERS), { status: 200 })),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows a loading message before users arrive', () => {
    renderPage()

    expect(screen.getByText('Loading users...')).toBeTruthy()
  })

  it('renders a row for each loaded user', async () => {
    renderPage()

    const rows = await screen.findAllByRole('row')
    // First row is the table header.
    expect(rows).toHaveLength(3)
    expect(within(rows[1]).getByText('aarav.sharma')).toBeTruthy()
    expect(within(rows[1]).getByText('Aarav Sharma')).toBeTruthy()
    expect(within(rows[2]).getByText('priya.nair')).toBeTruthy()
  })

  it('shows an alert when users fail to load', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('fail', { status: 500 })))

    renderPage()

    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('alert').textContent).toContain('Request failed with status 500')
  })

  it('toggles a user between Active and Inactive', async () => {
    renderPage()
    const rows = await screen.findAllByRole('row')

    await userEvent.click(within(rows[1]).getByRole('button', { name: 'Deactivate' }))

    expect(within(rows[1]).getByText('Inactive')).toBeTruthy()
    expect(within(rows[1]).getByRole('button', { name: 'Activate' })).toBeTruthy()
  })

  it('deletes a user only after confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderPage()
    await screen.findByText('aarav.sharma')

    await userEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(confirm).toHaveBeenCalledWith('Delete aarav.sharma?')
    await waitFor(() => expect(screen.queryByText('aarav.sharma')).toBeNull())
    expect(screen.getByText('priya.nair')).toBeTruthy()
  })

  it('keeps the user when deletion is cancelled', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderPage()
    await screen.findByText('aarav.sharma')

    await userEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(screen.getByText('aarav.sharma')).toBeTruthy()
  })
})
