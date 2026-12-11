# Utpost: rapport

Teamrepo: <länk> · Skriven mot taggen `M12` · I teamet: <namn>

## 1 Utpost före och efter

Skuldtabellen ur `docs/debt.md`, med status i dag och var det syns.

| # | Skulden vi ärvde | Status (betald, delvis, kvar) | Var det syns (fil eller PR) |
|---|---|---|---|
| 1 | Hemligheter hårdkodade i incheckad fil (`JWT_SECRET`, DB-lösenord) | Betald | `api/src/config.js`, `api/src/index.js` (`assertJwtSecret`), [PR #77](https://github.com/Snudde/utpost/pull/77) |
| 2 | SQL-injektion i guidesök (`/api/guides/search`) | Betald | `api/src/routes/guides.ts`, `api/src/routes/routes.test.js`, [PR #77](https://github.com/Snudde/utpost/pull/77), [PR #80](https://github.com/Snudde/utpost/pull/80) |
| 3 | Delete-endpoint för turer helt utan auth (`DELETE /api/tours/:id`) | Betald | `api/src/routes/tours.js`, `api/src/routes/routes.test.js`, [PR #49](https://github.com/Snudde/utpost/pull/49), [PR #77](https://github.com/Snudde/utpost/pull/77), [PR #80](https://github.com/Snudde/utpost/pull/80) |
| 4 | Ovaliderad bilddimension vid uppladdning (`POST /api/photos`) | Betald | `api/src/routes/photos.js` (`MAX_PIXELS`), `api/src/lib/schemas.js`, `api/src/routes/photos.test.js`, [PR #77](https://github.com/Snudde/utpost/pull/77) |
| 5 | Lösenord sparas i klartext i databasen | Betald | `api/src/lib/password.js` (`scrypt`), `api/src/routes/auth.ts`, `api/src/routes/routes.test.js`, [PR #77](https://github.com/Snudde/utpost/pull/77) |
| 6 | CPU-tung bildbehandling blockerar serverns event loop | Betald | `functions/src/process-image.js`, `api/src/routes/photos.js`, [PR #74](https://github.com/Snudde/utpost/pull/74), [PR #76](https://github.com/Snudde/utpost/pull/76) |
| 7 | JWT i `localStorage` (30 dagar) utan återkallningsmöjlighet | Delvis (1h livslängd och lagras i minnet, men ingen blocklist/refresh-token) | `api/src/lib/auth.js`, `client/src/lib/token.ts`, `docs/security.md`, [PR #77](https://github.com/Snudde/utpost/pull/77) |
| 8 | N+1-queries i turlistan | Delvis (löst med DataLoader i GraphQL som klienten använder; kvar i REST `GET /api/tours`) | `api/src/graphql/loaders.js`, [PR #66](https://github.com/Snudde/utpost/pull/66), [PR #70](https://github.com/Snudde/utpost/pull/70) (kvar i `api/src/routes/tours.js`) |
| 9 | Fel sväljs globalt i `unhandledRejection` istället för att hanteras per route | Betald | `api/src/app.js`, `api/src/lib/wrap.js`, `api/src/routes/routes.test.js`, [PR #77](https://github.com/Snudde/utpost/pull/77), [PR #80](https://github.com/Snudde/utpost/pull/80) |
| 10 | Duplicerad, oanvänd komponent (`web/src/components/PrimaryButton.jsx`) | Betald | Hela `web/` borttagen i [PR #73](https://github.com/Snudde/utpost/pull/73) |
| 11 | Mätpunkter utan höjd (`null`) räknas som havsnivå (`0`) | Betald | `client/src/lib/tours.ts`, `client/src/lib/tours.test.ts`, [PR #44](https://github.com/Snudde/utpost/pull/44) |
| 12 |

## 2 Arkitekturen i dag

<Skissen ur README, inbäddad eller länkad.>

<Fem till åtta meningar: vad delarna är, hur en förfrågan går genom systemet, var datan ligger och vad pipelinen gör.>

## 3 Tre beslut vi står för

### <Beslut 1>
<Ett stycke: valet, alternativet ni valde bort och priset. Länk till beslutsdokumentet.>

### <Beslut 2>
<Ett stycke, samma form.>

### <Beslut 3>
<Ett stycke, samma form.>

<Minst ett av de tre rör routing, state, struktur, skalbarhet eller prestanda.>

## 4 Kända brister och vad vi hade gjort annorlunda

<De viktigaste bristerna ur `docs/known-issues.md`, med länk. Sedan: vad ni vet nu som ni inte visste när ni valde, och vad ni hade gjort i stället.>

## 5 Kursmålen i repot

En fil eller en PR per rad.

| Kursmål | Var det syns |
|---|---|
| Fullstack 10 · Planera och implementera datalagring med SQL och/eller NoSQL | |
| Fullstack 11 · Planera och implementera ett GraphQL-API | |
| Fullstack 12 · Genomföra utveckling i TypeScript inom fullstackutveckling | |
| Fullstack 13 · Identifiera och tillämpa AI-verktyg säkert, etiskt och hållbart | |
| Fullstack 14 · Analysera och förebygga OWASP-sårbarheter genom säkra kodmönster | |
| Fullstack 15 · Tolka och anpassa AI-genererad kod i valt ramverk | |
| Fullstack 16 · Genomföra routing och state management i valt ramverk | |
| Fullstack 17 · Genomföra utveckling av en webbtjänst i valt ramverk | |
| Fullstack 18 · Integrera och arbeta med headless CMS i fullstackprojekt | |

## 6 Bidrag per person

Var och en skriver sitt eget stycke.

### <Namn>
- <länk till PR>: <en rad om vad den gjorde>
- <länk till PR>: <en rad>
- <länk till PR>: <en rad>
<Tre till fem PR:ar.>

### <Namn>
- <länk till PR>: <en rad>