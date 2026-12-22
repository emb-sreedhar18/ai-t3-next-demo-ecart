import type { ApiUser, User, UserInput } from '../types/user'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function toUser(apiUser: ApiUser, id: string): User {
  return {
    id,
    username: apiUser.email.split('@')[0],
    fullName: `${apiUser.firstName} ${apiUser.lastName}`.trim(),
    email: apiUser.email,
    active: true,
  }
}

export function normalize(input: UserInput): UserInput {
  return {
    username: input.username.trim(),
    fullName: input.fullName.trim(),
    email: input.email.trim(),
  }
}

export function validateUserInput(input: UserInput, users: User[], editingId?: string): string | null {
  const { username, fullName, email } = normalize(input)
  if (!username) return 'Username is required.'
  if (!fullName) return 'Full name is required.'
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.'
  const taken = users.some(
    (user) => user.id !== editingId && user.username.toLowerCase() === username.toLowerCase(),
  )
  if (taken) return 'That username already exists.'
  return null
}
