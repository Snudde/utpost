// Ett anrop till språkmodellen – delas av ai-review.mjs, ai-test.mjs och ai-explain.mjs (M11).
//
// Medvetna val:
// - Nyckeln läses ur miljövariabeln ANTHROPIC_API_KEY. Aldrig i repot, aldrig i en fil som committas.
//   Saknas den görs inget anrop: funktionen svarar med en rad som säger det.
// - Funktionen kastar aldrig. Går något fel (nyckeln, nätet, modellen avböjer) kommer det tillbaka
//   som { ok: false, text } med en mening på svenska. Den som anropar bestämmer vad som händer sedan.
// - Tokens = det ni betalar för. Raden skrivs till stderr: den hamnar i loggen, inte i svaret.
import Anthropic from '@anthropic-ai/sdk'

// Modellen. Pris: $4 per miljon tokens in, $20 per miljon tokens ut (tänkandet räknas som ut).
// En granskning av en vanlig PR kostar några tiotals öre. Byter ni modell: gör om utvärderingen.
export const MODEL = 'claude-opus-5-5'
const MAX_TOKENS = 16000 // tak för svaret, tänkandet inräknat
// Hur mycket modellen tänker innan den svarar: low | medium | high | xhigh | max. Mer = dyrare och långsammare.
const EFFORT = 'medium'

/**
 * @param {{ system: string, user: string }} fraga
 * @returns {Promise<{ ok: boolean, text: string }>}
 */
export async function ask({ system, user }) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return { ok: false, text: '_Hoppades över: ingen API-nyckel (ANTHROPIC_API_KEY)._' }
  }

  const client = new Anthropic() // läser ANTHROPIC_API_KEY ur miljön

  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      output_config: { effort: EFFORT },
      // Avböjer modellens säkerhetsfilter skickas anropet vidare till en annan modell i stället för att ge fel.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: user }],
    })

    // Svarade en reservmodell? Bra att veta när ni utvärderar: det är inte samma granskare.
    for (const block of response.content) {
      if (block.type === 'fallback') {
        console.error(`Reservmodell: ${block.from?.model} avböjde, ${block.to?.model} svarade.`)
      }
    }
    console.error(
      `Tokens: ${response.usage.input_tokens} in, ${response.usage.output_tokens} ut (${response.model}, stop_reason: ${response.stop_reason})`,
    )

    if (response.stop_reason === 'refusal') {
      return { ok: false, text: '_Modellens säkerhetsfilter avböjde. Gör det här steget för hand._' }
    }

    // Svaret är en lista av block. Tänkandet kommer som egna block – vi vill bara ha texten.
    let text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('\n')
      .trim()
    if (!text) return { ok: false, text: '_Modellen svarade utan text._' }
    if (response.stop_reason === 'max_tokens') text += '\n\n_(Svaret kortades av vid max_tokens.)_'
    return { ok: true, text }
  } catch (error) {
    // Typade fel från SDK:t. Mest specifikt först – alla ärver från Anthropic.APIError.
    console.error(error.status ?? '', error.message)
    if (error instanceof Anthropic.AuthenticationError) {
      return { ok: false, text: '_Kunde inte köras: API-nyckeln godtogs inte (401). Kontrollera ANTHROPIC_API_KEY._' }
    }
    if (error instanceof Anthropic.RateLimitError) {
      return { ok: false, text: '_Kunde inte köras: för många anrop just nu (429). Försök igen om en stund._' }
    }
    if (error instanceof Anthropic.APIError) {
      return { ok: false, text: `_Anropet misslyckades (${error.status ?? 'inget svar'})._` }
    }
    return { ok: false, text: '_Anropet misslyckades._' }
  }
}
