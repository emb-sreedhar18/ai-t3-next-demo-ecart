import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EditUserPage from '../components/edit-user'
import { DashboardProvider } from '../hooks/dashboard-context'

const push = vi.fn()
let routeId = '1'
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
  useParams: () => ({ id: routeId }),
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
      <EditUserPage />
    </DashboardProvider>,
  )
}

describe('EditUserPage', () => {
  beforeEach(() => {
    routeId = '1'
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(API_USERS), { status: 200 })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.clearAllMocks()
  })

  it('pre-fills the form with the user identified by the route id', async () => {
    renderPage()

    expect(await screen.findByDisplayValue('aarav.sharma')).toBeTruthy()
    expect((screen.getByLabelText('Full name') as HTMLInputElement).value).toBe('Aarav Sharma')
    expect((screen.getByLabelText('Email') as HTMLInputElement).value).toBe('aarav.sharma@example.com')
  })

  it('shows a not-found message for an unknown id once loading has finished', async () => {
    routeId = '99'
    renderPage()

    expect(await screen.findByText('User not found.')).toBeTruthy()
  })

  it('saves changes and navigates back to the list', async () => {
    renderPage()
    const fullName = await screen.findByDisplayValue('Aarav Sharma')

    await userEvent.clear(fullName)
    await userEvent.type(fullName, 'Aarav K. Sharma')
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(push).toHaveBeenCalledWith('/dashboard/users')
  })
})
