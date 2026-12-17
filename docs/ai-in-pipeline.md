# AI i flödet

Här står vad vi har kopplat in, vad det skickar och till vem, hur ofta det har rätt på våra egna PR:ar och vilka regler vi har för det. Varför steget bara får föreslå står i [beslutet](decisions/ai-granskning.md).

## Vad vi kopplade in

Workflowen [`ai-review.yml`](../.github/workflows/ai-review.yml) kör jobbet **AI-granskning (förslag)** när en PR mot `main` öppnas och vid varje ny push till den. Modellen (`claude-opus-5-5`) får diffen under `client/src` och `api/src`, utan de genererade typerna i `client/src/gql`, och svarar med högst åtta punkter som postas som en kommentar. Jobbet får läsa koden och kommentera, inget annat: det kan inte pusha, godkänna eller merga, det blir inte rött av det modellen svarar, och det är inte ett krav i branch protection.

Den ser inte resten av repot, databasen eller besluten i `docs/`. En diff över 1 500 rader granskas inte, och PR:ar från forkar hoppas över.

**Kostnad:** de tre granskningarna i utvärderingen kostade $0,04, $0,05 och $0,09, alltså ungefär $0,06 i snitt. Den största diffen var 604 rader och gav 9 510 tokens in och 2 606 ut. Siffrorna kommer från raden `Tokens:` i jobbens loggar. Priset är $4 per miljon tokens in och $20 per miljon ut, tänkandet inräknat ([prislistan](https://platform.claude.com/docs/en/about-claude/pricing), läst 2026-12-16). Taken i skripten (60 000 tecken diff, 16 000 tokens svar) gör att en granskning kan kosta högst runt $0,40. Varje push till en öppen PR är en ny granskning.

**Hållbarhet:** varje anrop kostar både pengar och energi, så vi skickar så lite som möjligt. En PR som bara ändrar text eller dokument skickar ingenting och kostar ingenting. Lockfilen och genererade typer är bortvalda, en ny push avbryter granskningen av den förra, och modellen tänker på nivån `medium` och inte högre.

## Vad vi skickar, och till vem

**Vad:** de ändrade raderna under `client/src` och `api/src` med några rader runt omkring, plus vår systemprompt i [`scripts/ai-review.mjs`](../scripts/ai-review.mjs). Inte PR:ens titel eller text, inte `.env`, inte databasen. Repot är publikt, så koden är redan läsbar för alla. Men en hemlighet som råkar hamna i en fil under mapparna följer med i diffen.

**Till vem:** Anthropic, via deras API. Avböjer modellens säkerhetsfilter går samma diff till en annan av deras modeller.

| Fråga | Svar | Källa, läst 2026-12-16 |
|---|---|---|
| Sparas det? | Ja. Det vi skickar och det modellen svarar raderas automatiskt inom 30 dagar. | [How long do you store my organization's data?](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) (uppdaterad 2026-07-01) |
| Kan det sparas längre? | Ja. Flaggas innehållet som brott mot användningsreglerna sparas det i upp till 2 år, och klassificeringen i upp till 7 år. Även lagkrav kan förlänga tiden. | Samma sida |
| Tränas modeller på det? | Nej, inte som standard för API:et. Undantaget är om man själv lämnar feedback eller väljer att dela data. Vårt steg gör inget av det. | [Is my data used for model training?](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) (uppdaterad 2026-08-18) |

Kursens nyckel gav `401` i [#91](https://github.com/Snudde/utpost/pull/91) och [#93](https://github.com/Snudde/utpost/pull/93), så nyckeln hör nu till ett eget konto i teamet. Den ligger bara som secret i GitHub. Svaren ovan gäller standardvillkoren och ändras om någon slår på datadelning på kontot.

## Utvärderingen

**Träff:** rätt och värt att åtgärda. **Miss:** fel, eller rätt men oviktigt. **Oavgjord:** kräver något modellen inte kan se, så en människa måste avgöra.

| PR | Punkten i några ord | Träff / miss / oavgjord | Varför | Vad vi gjorde |
|---|---|---|---|---|
| [#96](https://github.com/Snudde/utpost/pull/96), koden från #91 | En tur på 0,0004 km godkänns men sparas som 0 meter | Träff | Stämmer. Formuläret kontrollerade kilometer och skickade avrundade meter, och API:et tar emot 0. | Kontrollerar det avrundade värdet. Testet var rött före. |
| [#94](https://github.com/Snudde/utpost/pull/94) | Testet skriver över `URL` och återställer den inte | Träff | Stämmer, vi provade. Inget annat test påverkades, men vår kommentar om att funktionen saknas i testmiljön var fel. | Bytte till `vi.spyOn`, som modellen föreslog. |
| [#95](https://github.com/Snudde/utpost/pull/95), koden från #93 | `GET /api/users` har inget tak | Miss | Rätt men oviktigt. Staging har 12 användare, bara redaktörer når listan och klienten anropar den aldrig. Inget av det syns i diffen. | Inget. |
| [#94](https://github.com/Snudde/utpost/pull/94) | Måtten läses dyrt, tillåt hellre `blob:` i CSP:n | Oavgjord | Kostnaden stämmer: 45 ms mot 4 ms för ett foto på 4000×3000 i Edge, och 48 MB i minnet. Men sidan tar en bild i taget, och att lätta på CSP:n är ett säkerhetsval som modellen inte kan göra åt oss. | Behöll CSP:n. 45 ms märks inte bredvid uppladdningen. |

**Resultat:** två träffar, en miss och en oavgjord. Fyra punkter är för få för att säga hur ofta modellen har rätt. Allt den påstod om koden stämde. Det den inte kunde bedöma var om det spelade någon roll hos oss.

När #91 och #93 öppnades fungerade inte nyckeln. Koden granskades därför i efterhand i #96 och #95, som går mot `main` från före respektive PR och inte ska mergas.

## Våra regler

1. **Diffen först.** Den som granskar läser diffen och skriver ner sina egna anmärkningar innan hen läser AI-kommentaren.
2. **Varje punkt får ett svar.** Den som öppnade PR:en svarar före merge: åtgärdad, eller varför inte.
3. **Är vi oense avgör en människa.** Håller vi inte med skriver vi varför, och den som godkänner PR:en bestämmer. "Modellen sa det" är aldrig ett skäl. Kräver punkten något utanför diffen slår vi upp det i repot eller databasen.
4. **Modellen godkänner ingenting.** "Inget att anmärka på" räknas inte som granskning, och behörighet och inloggning kontrolleras alltid av en människa.
5. **Ny modell eller ny systemprompt är en ny granskare.** Då gör vi om utvärderingen.

## Den genererade komponenten

[`NewTourForm.vue`](../client/src/components/NewTourForm.vue) på `/turer/ny`: formuläret där en inloggad användare registrerar en tur. Mutationen `createTour` har funnits i API:et sedan M4, men klienten har aldrig haft något sätt att använda den.

**Prompten, ordagrant:**

> Skriv en Vue-komponent för Utpost där en inloggad användare kan registrera en ny tur: titel, starttid, längd, guide och anteckningar. Klienten är Vue 3 med TypeScript och hämtar data med urql mot ett GraphQL-API.

**Vad modellen fick se av repot:** ingenting. Claude Opus kördes i Claude Code som en ny agent utan vår konversation, med tillägget att den inte fick läsa filer, söka eller köra kommandon, och att den fick anta det den inte visste. Den sparade filen och gjorde inget annat.

| | |
|---|---|
| Commiten med den genererade koden, orörd | [`149ed80`](https://github.com/Snudde/utpost/commit/149ed80e284b28467d466a8f891ac55ec87c1b21) |
| PR:en med anpassningarna | [#91](https://github.com/Snudde/utpost/pull/91) |
| Se skillnaden | `git diff 149ed80 HEAD -- client/src/components/NewTourForm.vue` |

**Det vi ändrade, och varför:**

| Ändring | Frågan den svarar på | Varför |
|---|---|---|
| `startsAt`, `durationMinutes` och `guide.name` blev `startedAt`, `distanceM` och `guide.title`. Frågorna går genom `graphql()` och codegen i stället för egna interface. | Datan | Fälten fanns inte i schemat. Codegen stoppade bara `name`. De två andra låg i ett interface som modellen skrivit själv, så typkontrollen hade godkänt dem och felet hade synts först när någon sparade en tur. |
| urql-klienten skickar med token (`client/src/urql.ts`). | Säkerheten | Modellen antog att inloggningen redan följde med. Det gjorde den bara i REST-anropen, så `createTour` hade svarat `UNAUTHENTICATED` för alla. Felet fanns i vår kod, inte i modellens. |
| Knappen får `aria-disabled` medan turen sparas, och fälten stängs inte av. | Tangentbordet | Modellen satte `disabled` på allt. Ett element som blir `disabled` tappar fokus. Efter ett fel hade Enter inte gjort någonting för den som vill försöka igen, och en skärmläsare hade tappat sin plats. Vi provade det i Edge. |
| Guiden är valfri, och går listan inte att hämta kan turen sparas ändå. | Tillstånden | Modellen krävde en guide. Då hade ett fel i guidelistan stoppat hela formuläret. |
| Egen route med `requiresAuth`, och samma kort och knapp som inloggningen. | Formen | Komponenten var inte inkopplad någonstans, och felrött på mörk bakgrund gick inte att läsa i mörkt läge. |

**Det modellen gissade som inte stämde med vårt repo:** att "längd" är tid i minuter (hos oss är det sträcka i meter), att en guide är en person med ett namn (hos oss är det en led med en titel), att titeln får vara högst 100 tecken (API:et säger 120) och att token redan skickades med. Alla fyra såg lika säkra ut som det som stämde.

**Det vi behöll:** felmeddelandena per fält, att fokus flyttas till första felet och att bekräftelsen läses upp av skärmläsare.
