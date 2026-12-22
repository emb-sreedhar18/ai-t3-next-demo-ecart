import type { ApiUser } from '../types/user'

export async function fetchUsers(signal: AbortSignal): Promise<ApiUser[]> {
  const response = await fetch('/api/users', { signal })
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  const data: { users: ApiUser[] } = await response.json()
  return data.users
}
