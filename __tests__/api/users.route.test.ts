// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { GET } from '../../src/app/api/users/route'

describe('GET /api/users', () => {
  it('returns 200 with a non-empty list of users', async () => {
    const response = await GET()
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(Array.isArray(body.users)).toBe(true)
    expect(body.users.length).toBeGreaterThan(0)
  })

  it('returns users with the expected fields', async () => {
    const response = await GET()
    const { users } = await response.json()

    for (const user of users) {
      expect(user).toEqual({
        firstName: expect.any(String),
        lastName: expect.any(String),
        email: expect.stringMatching(/^[^\s@]+@[^\s@]+\.[^\s@]+$/),
        phone: expect.any(String),
      })
    }
  })
})
