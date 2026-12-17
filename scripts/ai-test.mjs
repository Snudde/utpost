// Testgenerering (M11): ber en språkmodell skriva Vitest-tester för en fil.
// Testfilen skrivs till stdout – ni läser den, sparar den och kör den själva.
//
//   Ur koden:   npm run --silent ai:test -- client/src/lib/duration.ts > client/src/lib/duration.ai.test.ts
//   Ur specen:  npm run --silent ai:test -- client/src/lib/duration.ts docs/gangtid.md > client/src/lib/duration.spec.test.ts
//
// Skillnaden mellan de två raderna är hela poängen: utan specen vet modellen bara vad koden GÖR,
// inte vad den SKA göra. Ett test som skrivs ur koden är grönt även när koden har fel.
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { ask } from './lib/claude.mjs'

const [sourcePath, specPath] = process.argv.slice(2)
if (!sourcePath) {
  console.error('Användning: npm run --silent ai:test -- <källfil> [<specfil>] > <testfil>')
  process.exit(1)
}

const source = readFileSync(sourcePath, 'utf8')
const spec = specPath ? readFileSync(specPath, 'utf8') : null
const modul = `./${basename(sourcePath).replace(/\.(ts|js)$/, '')}`

const SYSTEM_PROMPT = `Du skriver enhetstester i Vitest (TypeScript) för en fil i Utpost. Svara med testfilens innehåll och inget annat: ingen inledning, ingen förklaring, inga markdown-staket.

Regler:
- Importera describe, it och expect från 'vitest', och det som testas från '${modul}'.
- Testnamn på svenska som säger vad som ska gälla, inte hur koden gör.
- Testa gränsvärden, inte bara mitten.
- Får du en specifikation är det den som gäller, inte koden. Skriv testerna ur specifikationen, även om koden gör något annat. Laga inte koden.
- Får du ingen specifikation: skriv tester för det koden gör.`

const user = spec
  ? `Specifikationen:\n\n<spec>\n${spec}\n</spec>\n\nFilen som ska testas (${sourcePath}):\n\n<kod>\n${source}\n</kod>`
  : `Filen som ska testas (${sourcePath}):\n\n<kod>\n${source}\n</kod>`

const { ok, text } = await ask({ system: SYSTEM_PROMPT, user })
if (!ok) {
  // Inget test att spara: felet till stderr så att det inte hamnar i testfilen.
  console.error(text)
  process.exit(1)
}

// Modeller sätter ibland ett kodstaket runt svaret trots instruktionen. Ta bort det om det finns.
console.log(text.replace(/^```[a-z]*\n/, '').replace(/\n```\s*$/, ''))
