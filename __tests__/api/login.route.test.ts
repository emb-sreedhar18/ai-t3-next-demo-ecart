// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { POST } from '../../src/app/api/login/route'

function postJson(body: string) {
  return new Request('http://localhost/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
}

describe('POST /api/login', () => {
  it('returns the username for valid credentials', async () => {
    const response = await POST(postJson(JSON.stringify({ username: 'admin', password: 'admin' })))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ username: 'admin' })
  })

  it('returns 401 when the password is wrong', async () => {
    const response = await POST(postJson(JSON.stringify({ username: 'admin', password: 'nope' })))

    expect(response.status).toBe(401)
    expect(await response.json()).toEqual({ error: 'Invalid username or password.' })
  })

  it('returns 401 when the username is wrong', async () => {
    const response = await POST(postJson(JSON.stringify({ username: 'someone', password: 'admin' })))

    expect(response.status).toBe(401)
  })

  it('returns 401 when credentials are missing', async () => {
    const response = await POST(postJson(JSON.stringify({})))

    expect(response.status).toBe(401)
  })

  it('returns 400 when the body is not valid JSON', async () => {
    const response = await POST(postJson('{not json'))

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Invalid request body.' })
  })

  it('returns 401 when the body is JSON null', async () => {
    const response = await POST(postJson('null'))

    expect(response.status).toBe(401)
  })
})
