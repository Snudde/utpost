# Skuldlistan

Skulderna vi ärvde i september, och hur det gick. Uppdaterad 2026-12-17, inför `M12`.

**Tio av tolv är betalda. Två är delvis betalda och ingen är helt kvar.**

## Status

| # | Skulden | Status | Var det syns | Vad som återstår |
|---|---|---|---|---|
| 1 | Hemligheter i koden | **Delvis** | Staging får en slumpad `JWT_SECRET` och ett eget databaslösenord: [`skapa-staging.sh`](../infra/azure/skapa-staging.sh), [#71](https://github.com/Snudde/utpost/pull/71) | Saknas `JWT_SECRET` startar API:et ändå. [`config.js`](../api/src/config.js) faller tillbaka på utvecklingsnyckeln, och spärren `assertJwtSecret` körs bara i `index.js`, inte i `boot.js` som containern startar |
| 2 | SQL-injektion i sök | Betald | Sökordet är en parameter i [`guides.ts`](../api/src/routes/guides.ts), [#77](https://github.com/Snudde/utpost/pull/77). [#80](https://github.com/Snudde/utpost/pull/80) visar att testet blir rött utan fixen |  |
| 3 | Radera tur utan inloggning | Betald | Inloggning och ägarkontroll i [`tours.js`](../api/src/routes/tours.js), [#49](https://github.com/Snudde/utpost/pull/49) och [#77](https://github.com/Snudde/utpost/pull/77) |  |
| 4 | Bildmått utan gräns | Betald | Högst 50 megapixel, i [`photos.js`](../api/src/routes/photos.js) och i funktionen, [#76](https://github.com/Snudde/utpost/pull/76) |  |
| 5 | Lösenord i klartext | Betald | scrypt i [`password.js`](../api/src/lib/password.js), [#77](https://github.com/Snudde/utpost/pull/77). Hashen lämnades ut av `GET /api/tours` tills [#93](https://github.com/Snudde/utpost/pull/93) |  |
| 6 | Bildarbetet blockerar servern | Betald | Ligger i [`process-image.js`](../functions/src/process-image.js), [#74](https://github.com/Snudde/utpost/pull/74). Längsta svar från `/api/health` under last: 696 ms blev 8 ms ([`serverless.md`](decisions/serverless.md)) |  |
| 7 | JWT i 30 dagar, går inte att återkalla | **Delvis** | En timme, och bara i minnet: [`token.ts`](../client/src/lib/token.ts), [#77](https://github.com/Snudde/utpost/pull/77) | En stulen token gäller tills timmen är slut. Filen [`session.ts`](../client/src/stores/session.ts) sparar i `localStorage`, men används inte och kan tas bort |
| 8 | N+1-frågor i turlistan | Betald | DataLoader i [`loaders.js`](../api/src/graphql/loaders.js): 139 frågor blev 4, [#66](https://github.com/Snudde/utpost/pull/66). REST-listan med samma loop är borttagen i [#93](https://github.com/Snudde/utpost/pull/93) |  |
| 9 | Fel sväljs och anrop hänger | Betald | Felhanteraren i [`app.js`](../api/src/app.js) och [`wrap.js`](../api/src/lib/wrap.js), [#77](https://github.com/Snudde/utpost/pull/77) |  |
| 10 | Duplicerad, oanvänd komponent | Betald | Hela React-klienten är borttagen i [#73](https://github.com/Snudde/utpost/pull/73) |  |
| 11 | Saknad höjd räknas som havsnivå | Betald | Punkter utan höjd hoppas över i [`tours.ts`](../client/src/lib/tours.ts). Testerna kom i [#44](https://github.com/Snudde/utpost/pull/44) |  |
| 12 | Ingen dokumentation om varför | Betald | Ett dokument per beslut i [`docs/decisions/`](decisions/), och [README](../README.md) med arkitekturskiss |  |

Skuld 1 och 7 står också i [`known-issues.md`](known-issues.md), med skälet till att de inte stoppar `v1.0`.

## Inventeringen från M0

Det här var vår backlog över teknisk skuld i projektet. Sökvägarna och raderna är som de såg ut då. Listan rangordnas efter **risk**, inte
efter vad som stör oss mest när vi läser koden.

**Allvar:**
- **Hög** – kan ge dataläckor, avbrott eller fel data
- **Medel** – bromsar varje ändring
- **Låg** – stör men kostar lite

| # | Vad | Var (fil och rad) | Varför det är ett problem | Allvar | Issue |
|---|-----|--------------------|-----------------------------|--------|-------|
| 1 | Hemligheter hårdkodade i incheckad fil | api/src/config.js:2-6 | JWT-secret och DB-lösenord ligger i klartext i git. Läcker repot kan tokens förfalskas (även admin) och all auth kringgås. | Hög | [#15](https://github.com/Snudde/utpost/issues/15) |
| 2 | SQL-injektion i sök | api/src/routes/guides.js:22-26 | req.query.q klistras rakt in i SQL-strängen istället för att parametriseras. Ger full läs/skriv-access till databasen. | Hög | [#16](https://github.com/Snudde/utpost/issues/16) |
| 3 | Delete-endpoint helt utan auth | api/src/routes/tours.js:47-51 | DELETE /:id saknar requireUser (till skillnad från POST /). Vem som helst kan radera andras turer utan token. | Hög | [#17](https://github.com/Snudde/utpost/issues/17) |
| 4 | Ovaliderad bilddimension | api/src/routes/photos.js:39-43 | width/height från req.body går rakt in i en Uint8Array-allokering utan gräns. Ett stort värde kraschar/DoS:ar servern. | Hög | [#18](https://github.com/Snudde/utpost/issues/18) |
| 5 | Lösenord sparas i klartext | api/src/routes/auth.js:8-25 | Sparas/jämförs som `plaintext:${password}` trots kolumnnamnet password_hash. Läcker DB:n exponeras alla lösenord direkt. | Hög | [#19](https://github.com/Snudde/utpost/issues/19) |
| 6 | CPU-tung bildbehandling blockerar servern | api/src/routes/photos.js:10-49 | Bildomskalning med nästlade pixel-loopar körs synkront i event loop-tråden. Blockerar hela servern under varje uppladdning. | Hög | [#20](https://github.com/Snudde/utpost/issues/20) |
| 7 | JWT utan återkallningsmöjlighet | web/src/pages/Login.jsx:18-19, api/src/lib/auth.js:5 | Token sparas i localStorage och gäller 30 dagar, ingen logout/blocklist. Stöld eller XSS ger långvarig åtkomst. | Hög | [#21](https://github.com/Snudde/utpost/issues/21) |
| 8 | N+1-queries i turlistan | api/src/routes/tours.js:7-22 | Loop med await gör 4 sekventiella queries per tur istället för en join. Bromsar allt vid skalning. | Medel | [#22](https://github.com/Snudde/utpost/issues/22) |
| 9 | Fel sväljs globalt istället för att hanteras per route | api/src/index.js:25-29 | unhandledRejection loggar bara felet, routes saknar try/catch. Requests hänger tyst istället för att svara med felkod. | Medel | [#23](https://github.com/Snudde/utpost/issues/23) |
| 10 | Duplicerad, oanvänd komponent | web/src/components/PrimaryButton.jsx | Klassbaserad kopia av Button.jsx, importeras aldrig. Skapar osäkerhet om vilken komponent som gäller. | Låg | [#24](https://github.com/Snudde/utpost/issues/24) |
| 11 | Mätpunkter utan höjd räknas som havsnivå | client/src/lib/tours.ts:3-8 | Saknat höjdvärde (`null`) räknas som 0 (havsnivå), vilket skapar falska, enorma höjdskillnader vid tillfälligt tappad GPS-signal. | Medel | [#25](https://github.com/Snudde/utpost/issues/25) |
| 12 | Ingen dokumentation om varför | hela repot | Inget beslut var nedskrivet. Den som tog över visste inte vad som var medvetet och vad som var slump. Tillagd i M12. | Medel | – |
