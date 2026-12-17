import { afterEach, describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { fireEvent } from '@testing-library/vue'
import NewTourForm from './NewTourForm.vue'
import { urqlPlugin } from '../test-urql'

// fetch mockas och urql gör resten, som i appen: då ser testet exakt vad som skickas till API:et.
// Varje svar väljs på frågans namn, eftersom formuläret både hämtar guider och sparar turen.
type Svar = { data?: unknown; errors?: unknown[] }
const GUIDER: Svar = { data: { guides: [{ id: '3', title: 'Norra Björnleden 3' }] } }

const mockApi = (createTour: Svar | Promise<Svar>, guider: Svar = GUIDER) => {
  const skickat: { title: string; [falt: string]: unknown }[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      const { query, variables } = JSON.parse(String(init.body))
      const sparar = query.includes('mutation CreateTour')
      if (sparar) skickat.push(variables.input)
      return new Response(JSON.stringify(sparar ? await createTour : guider), {
        headers: { 'Content-Type': 'application/json' },
      })
    }),
  )
  return skickat
}

const renderForm = () =>
  render(NewTourForm, {
    global: {
      plugins: [urqlPlugin()],
      stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
    },
  })

const fyllI = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('Titel'), 'Kvällstur')
  await fireEvent.update(screen.getByLabelText('Starttid'), '2026-12-01T17:30')
  await user.type(screen.getByLabelText('Längd (km)'), '8.4')
}
const spara = () => screen.getByRole('button', { name: 'Spara tur' })

describe('NewTourForm (M11)', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('skickar fälten som API:et vill ha dem: startedAt i UTC, längden i meter, guiden valfri', async () => {
    const skickat = mockApi({ data: { createTour: { id: '201', title: 'Kvällstur' } } })
    const user = userEvent.setup()
    renderForm()
    await fyllI(user)
    await user.click(spara())

    expect(await screen.findByRole('link', { name: 'Visa turen' })).toHaveAttribute(
      'href',
      '/turer/201',
    )
    expect(screen.getByRole('status')).toHaveTextContent('Turen ”Kvällstur” är registrerad.')
    expect(skickat).toEqual([
      {
        title: 'Kvällstur',
        startedAt: new Date('2026-12-01T17:30').toISOString(),
        distanceM: 8400,
        guideId: null,
        notes: null,
      },
    ])
  })

  it('skickar vald guide med id', async () => {
    const skickat = mockApi({ data: { createTour: { id: '202', title: 'Kvällstur' } } })
    const user = userEvent.setup()
    renderForm()
    await screen.findByRole('option', { name: 'Norra Björnleden 3' })
    await fyllI(user)
    await user.selectOptions(screen.getByLabelText('Guide (valfritt)'), 'Norra Björnleden 3')
    await user.click(spara())

    await waitFor(() => expect(skickat[0]?.guideId).toBe('3'))
  })

  it('tomt formulär: inget skickas, felen visas och fokus hamnar på det första felet', async () => {
    const skickat = mockApi({ data: null })
    const user = userEvent.setup()
    renderForm()
    await user.click(spara())

    expect(screen.getByText('Ange en titel.')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByLabelText('Titel')).toHaveFocus())
    expect(screen.getByLabelText('Titel')).toHaveAccessibleDescription('Ange en titel.')
    expect(skickat).toEqual([])
  })

  it('en längd som avrundas till 0 meter: inget skickas och felet visas', async () => {
    const skickat = mockApi({ data: { createTour: { id: '205', title: 'Kvällstur' } } })
    const user = userEvent.setup()
    renderForm()
    await fyllI(user)
    await fireEvent.update(screen.getByLabelText('Längd (km)'), '0.0004')
    await user.click(spara())

    expect(await screen.findByText(/Ange längden i kilometer/)).toBeInTheDocument()
    expect(skickat).toEqual([])
  })

  it('nekad av API:et: felet läses upp och det användaren skrev är kvar', async () => {
    mockApi({
      data: null,
      errors: [{ message: 'Du måste vara inloggad', extensions: { code: 'UNAUTHENTICATED' } }],
    })
    const user = userEvent.setup()
    renderForm()
    await fyllI(user)
    await user.click(spara())

    expect(await screen.findByRole('alert')).toHaveTextContent('Du är inte längre inloggad')
    expect(screen.getByLabelText('Titel')).toHaveValue('Kvällstur')
  })

  it('medan turen sparas: knappen behåller fokus och ett andra klick skickar inget', async () => {
    let svara: (svar: Svar) => void = () => {}
    const skickat = mockApi(new Promise<Svar>((resolve) => (svara = resolve)))
    const user = userEvent.setup()
    renderForm()
    await fyllI(user)
    await user.click(spara())

    const sparar = await screen.findByRole('button', { name: 'Sparar…' })
    expect(sparar).toHaveAttribute('aria-disabled', 'true')
    expect(sparar).toBeEnabled()
    expect(sparar).toHaveFocus()
    await user.click(sparar)
    svara({ data: { createTour: { id: '203', title: 'Kvällstur' } } })

    await screen.findByRole('link', { name: 'Visa turen' })
    expect(skickat).toHaveLength(1)
  })

  it('guiderna går inte att hämta: felet visas, men turen går att spara utan guide', async () => {
    const skickat = mockApi(
      { data: { createTour: { id: '204', title: 'Kvällstur' } } },
      { errors: [{ message: 'databasen svarar inte' }] },
    )
    const user = userEvent.setup()
    renderForm()
    expect(await screen.findByText(/Guiderna kunde inte hämtas\./)).toBeInTheDocument()
    await fyllI(user)
    await user.click(spara())

    await screen.findByRole('link', { name: 'Visa turen' })
    expect(skickat[0]?.guideId).toBeNull()
  })
})
