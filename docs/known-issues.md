# Kända brister

Det vi vet inte fungerar som det borde i `v1.0`. Listan bygger på en genomgång av [appen i molnet](https://utpost-staging.blackglacier-52e63275.swedencentral.azurecontainerapps.io) 2026-12-17 och på koden.

En brist är **kritisk** om appen inte går att nå, inloggningen inte fungerar, data går förlorad eller en känd sårbarhet står öppen. En sådan lagas innan vi släpper. Ingen rad nedan är kritisk.

## Det en användare märker

| # | Brist | Påverkan | Varför den inte stoppar v1.0 |
|---|---|---|---|
| 1 | Databaserna fylls om med testdata när appen har vilat | Turer och konton som någon har skapat försvinner | Det är ett medvetet val för staging, där allt innehåll är testdata. Produktion får hanterade databaser ([`hosting.md`](decisions/hosting.md)) |
| 2 | Första anropet efter en paus tar upp till en minut | Besökaren väntar, eller får fel 502 och behöver ladda om | Appen går att nå så fort den har startat. Priset för att den kostar 0 kr när ingen använder den |
| 3 | En omladdning av sidan loggar ut | Användaren måste logga in igen | Inloggningen fungerar. Token ligger bara i minnet, så att ett skadligt skript inte kan läsa den ur `localStorage` ([`security.md`](security.md)) |
| 4 | Opublicerade guider syns i listan | 5 av 40 guider, till exempel "Stora Björnleden 1", går att läsa fast de är markerade som opublicerade | Guiderna är testdata och innehåller inget känsligt. Utkasten i Contentful är skyddade och kräver rollen editor |
| 5 | En tur som skapas i appen saknar mätpunkter | Turens sida visar "0 mätpunkter · 0 höjdmeter" | Titel, tid, längd och guide sparas som de ska. Det finns ännu ingen import från klocka eller telefon |
| 6 | Bilderna sparas inte, bara namn och mått | Användaren ser en rad med filnamnet, aldrig bilden | Uppladdningen visar att funktionen i molnet fungerar. Lagring av filer är nästa steg ([`serverless.md`](decisions/serverless.md)) |
| 7 | Alla sidor heter "Vite App", och en guide som saknas svarar 200 | Fliken har fel namn, och sökmotorer ser en tom sida | Besökaren får rätt innehåll och texten "Guiden hittades inte". Följer av valet att rita i webbläsaren ([`rendering.md`](decisions/rendering.md)) |

## Det som syns i koden och driften

| # | Brist | Påverkan | Varför den inte stoppar v1.0 |
|---|---|---|---|
| 8 | API:et startar även om `JWT_SECRET` saknas (skuld 1) | Utan egen nyckel används den som står i koden. Då kan vem som helst tillverka en inloggning | Staging har en egen, slumpad nyckel. Kontrollerat 2026-12-17: en token därifrån är inte signerad med nyckeln i koden |
| 9 | En token går inte att återkalla (skuld 7) | Den som stjäl en token kan använda den i högst en timme | Token sparas aldrig på disk och skickas bara över https |
| 10 | GraphQL har ingen gräns för hur stor en fråga får vara | Någon kan göra appen långsam med en tung fråga | `tours` lämnar högst 200 rader, och bara en instans körs, så det kostar inte mer. Appen hämtar sig när frågan är klar |
| 11 | Nya turer skrivs inte till MongoDB | Den som frågar efter `logs` i GraphQL får en tom lista för en ny tur | Ingen vy läser därifrån ([`databas.md`](decisions/databas.md)) |
| 12 | `semver` har en känd sårbarhet, nivå medel | Ett specialgjort versionsnummer kan låsa processen | Paketet kommer med `jsonwebtoken` och jämför bara Nodes eget versionsnummer, aldrig något en användare skickar |
| 13 | En ny redaktör går bara att lägga till i databasen | Vi måste göra det för hand | Det finns en redaktör från start. Registreringen ger alltid rollen member |
| 14 | Jobben Säkerhet och Prestanda är inte krav för merge | En PR kan mergas fast de är röda | De körs på varje PR och syns där. Den som godkänner kontrollerar dem |
| 15 | AI-granskningen är inte utvärderad (M11) | Vi vet inte hur ofta den har rätt | Den ger bara förslag och kan inte stoppa en merge. Nyckeln vi fick fungerar inte ([`ai-in-pipeline.md`](ai-in-pipeline.md)) |

## Lagat inför v1.0

| Brist | Kritisk | Lagad i |
|---|---|---|
| `GET /api/tours` lämnade ut e-post och lösenordshash utan inloggning | Ja | [#93](https://github.com/Snudde/utpost/pull/93) |
| `GET /api/users` visade alla användares e-post utan inloggning | Ja | [#93](https://github.com/Snudde/utpost/pull/93) |
| Vem som helst kunde registrera sig som redaktör | Ja | [#93](https://github.com/Snudde/utpost/pull/93) |
| Oväntade fel visade filer och sökvägar på servern | Ja | [#93](https://github.com/Snudde/utpost/pull/93) |
| Det gick inte att ladda upp en bild från turens sida i molnet | Nej | [`photos.ts`](../client/src/lib/photos.ts), med test i `photos.test.ts` |
