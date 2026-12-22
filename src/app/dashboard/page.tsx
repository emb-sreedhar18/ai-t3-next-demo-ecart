import DashboardHomePage from '../../features/dashboard/components/dashboard-home'

// The dashboard layout renders nothing until the client-side session check passes, so this page has no static UI to validate.
export const instant = false

export default function Page() {
  return <DashboardHomePage />
}
