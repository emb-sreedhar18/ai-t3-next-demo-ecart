import AddUserPage from '../../../../features/users/components/add-user'

// The dashboard layout renders nothing until the client-side session check passes, so this page has no static UI to validate.
export const instant = false

export default function Page() {
  return <AddUserPage />
}
