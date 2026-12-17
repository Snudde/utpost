import { afterEach, describe, expect, it, vi } from 'vitest'
import { readImageDimensions } from './photos'

// nginx sätter CSP:n img-src 'self' data: (client/security-headers.conf). En <img> med en blob-URL
// stoppas därför i molnet, fast den fungerar i vite. Måtten måste läsas utan blob-URL.
describe('readImageDimensions', () => {
  afterEach(() => vi.unstubAllGlobals())

  const file = new File(['pixels'], 'fjall.jpg', { type: 'image/jpeg' })

  it('läser måtten utan att skapa en blob-URL, som CSP:n stoppar', async () => {
    const createObjectURL = vi.fn(() => 'blob:test')
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() }) // finns inte i jsdom
    const close = vi.fn()
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => ({ width: 4000, height: 3000, close })),
    )

    const result = await Promise.race([
      readImageDimensions(file),
      new Promise((resolve) => setTimeout(resolve, 200, 'inget svar')),
    ])

    expect(createObjectURL).not.toHaveBeenCalled()
    expect(result).toEqual({ width: 4000, height: 3000 })
    expect(close).toHaveBeenCalled()
  })

  it('säger att filen inte är en bild när den inte går att avkoda', async () => {
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => {
        throw new DOMException('The source image could not be decoded.', 'InvalidStateError')
      }),
    )

    await expect(readImageDimensions(file)).rejects.toThrow('Kunde inte läsa vald fil som en bild.')
  })
})
