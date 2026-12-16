import { afterEach, describe, it, expect, vi } from 'vitest'
import { client } from './urql'
import { setToken } from './lib/token'

const anrop = async () => {
  const fetchMock = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(JSON.stringify({ data: { regions: [] } }), {
        headers: { 'Content-Type': 'application/json' },
      }),
    ),
  )
  vi.stubGlobal('fetch', fetchMock)
  await client.query('{ regions }', {}, { requestPolicy: 'network-only' }).toPromise()
  return new Headers(fetchMock.mock.calls[0]![1]?.headers)
}

describe('urql-klienten (M11)', () => {
  afterEach(() => {
    setToken(null)
    vi.unstubAllGlobals()
  })

  it('skickar med token när man är inloggad, och ingen annars', async () => {
    expect((await anrop()).has('Authorization')).toBe(false)
    setToken('jwt-fran-api')
    expect((await anrop()).get('Authorization')).toBe('Bearer jwt-fran-api')
  })
})
