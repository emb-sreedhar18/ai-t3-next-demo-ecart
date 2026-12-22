import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginForm from '../../../src/features/auth/components/login-form'
import DashboardLayout from '../../../src/features/dashboard/components/dashboard-layout'
import DashboardHomePage from '../../../src/features/dashboard/components/dashboard-home'
import AllUsersPage from '../../../src/features/users/components/all-users'
import AddUserPage from '../../../src/features/users/components/add-user'
import EditUserPage from '../../../src/features/users/components/edit-user'
import { usePathname, setPath } from './navigation'

// Mirrors the app's routing: the login page sits outside the dashboard layout,
// and every dashboard page shares one layout instance (and one users provider).
export function App() {
  const path = usePathname()
  if (path === '/login') return <LoginForm />
  return <DashboardLayout>{renderDashboardPage(path)}</DashboardLayout>
}

function renderDashboardPage(path: string) {
  if (path === '/dashboard') return <DashboardHomePage />
  if (path === '/dashboard/users') return <AllUsersPage />
  if (path === '/dashboard/users/add') return <AddUserPage />
  if (/^\/dashboard\/users\/[^/]+\/edit$/.test(path)) return <EditUserPage />
  return <p>Not found</p>
}

export function resetRouter() {
  setPath('/login')
}

export function navigate(path: string) {
  act(() => setPath(path))
}

// Renders the app at the login page and signs in through the real form and API.
export async function signIn(username = 'admin', password = 'admin') {
  render(<App />)
  await userEvent.type(screen.getByLabelText('Username'), username)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByRole('heading', { name: 'Dashboard' })
}
