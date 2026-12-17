# Utpost: rapport

Teamrepo: [Snudde/utpost](https://github.com/Snudde/utpost) · Skriven mot `main` 2026-12-16, taggen `M12` är inte satt (se del 4) · I teamet: Benjamin Klingberg, Kalle Salomonsson, Oskar Svedlund

## 1 Utpost före och efter

Skuldtabellen ur [`docs/debt.md`](debt.md). Vi inventerade elva skulder.

| # | Skulden vi ärvde | Status | Var det syns |
|---|---|---|---|
| 1 | Hemligheter hårdkodade i koden | Betald | [`config.js`](../api/src/config.js): API:et startar inte utan en lång `JWT_SECRET` ur miljön |
| 2 | SQL-injektion i sök | Betald | [`guides.ts`](../api/src/routes/guides.ts). [#80](https://github.com/Snudde/utpost/pull/80) visar att testet blir rött utan fixen |
| 3 | Radera tur utan inloggning | Betald | [`tours.js`](../api/src/routes/tours.js), [#49](https://github.com/Snudde/utpost/pull/49) |
| 4 | Bildmått utan gräns | Betald | [`photos.js`](../api/src/routes/photos.js), [#76](https://github.com/Snudde/utpost/pull/76) |
| 5 | Lösenord i klartext | Delvis | Hashas med scrypt i [`password.js`](../api/src/lib/password.js), men hashen läcker i ett REST-svar (del 4) |
| 6 | Bildbehandling blockerar servern | Betald | [`functions/`](../functions/src/process-image.js), [#74](https://github.com/Snudde/utpost/pull/74): längsta health-svaret under last gick från 696 till 8 ms |
| 7 | JWT i 30 dagar i localStorage | Delvis | 1 timme och bara i minnet ([`token.ts`](../client/src/lib/token.ts)), men går inte att återkalla |
| 8 | N+1-frågor i turlistan | Delvis | GraphQL: 139 frågor blev 4 ([#66](https://github.com/Snudde/utpost/pull/66)). `GET /api/tours` i REST har kvar loopen |
| 9 | Fel sväljs och anrop hänger | Betald | Felhanteraren i [`app.js`](../api/src/app.js) och [`wrap.js`](../api/src/lib/wrap.js), [#77](https://github.com/Snudde/utpost/pull/77) |
| 10 | Duplicerad, oanvänd komponent | Betald | Hela React-klienten är borttagen i [#73](https://github.com/Snudde/utpost/pull/73) |
| 11 | Saknad höjd räknas som havsnivå | Betald | [`tours.ts`](../client/src/lib/tours.ts) och [`tours.test.ts`](../client/src/lib/tours.test.ts) |

## 2 Arkitekturen i dag

```mermaid
flowchart LR
  B[Webbläsaren<br/>Vue, Pinia, urql] --> N[nginx]
  N -->|/graphql och /api| A[API<br/>Express, GraphQL Yoga]
  A --> P[(Postgres)]
  A --> M[(MongoDB)]
  A --> C[Contentful]
  A --> F[Azure Functions<br/>process-image]
```

Klienten är en Vue-app som nginx skickar ut som statiska filer. Alla anrop går till samma adress, och nginx skickar `/graphql` och `/api` vidare till API:et. Listor och sammansatta vyer läses med GraphQL, medan inloggning, bilder och turens detaljsida använder REST. Användare, guider, turer och uppgifter om bilderna ligger i Postgres. Turernas mätpunkter läses ur MongoDB i GraphQL, och guidernas brödtext och redaktionens notiser kommer från Contentful. Bildarbetet görs av en funktion utanför API:et, så att en uppladdning inte stoppar andra anrop. Pipelinen kör lint, typer, tester, säkerhetsskanning och prestandabudget på varje PR. Efter merge till `main` byggs imagerna och läggs ut i Azure, och deployen blir grön först när `/api/health` svarar med rätt sha ([`docs/pipeline.md`](pipeline.md)).

## 3 Tre beslut vi står för

### GraphQL bredvid REST

Vi läser listor och sammansatta vyer med GraphQL och behåller REST för inloggning, uppladdning och hälsokontroll. Alternativet var att bara ha REST och bygga smalare endpoints för varje vy. Det hade gått, men varje ny vy hade krävt en ändring i API:et. Med GraphQL gick turlistan från 282 kB till 7 kB. Priset är två vägar in till samma data, och båda måste skyddas. Det har vi redan fått betala: GraphQL kan inte lämna ut lösenordshashen, men den gamla REST-listan gör det. Beslutet: [`api-stil.md`](decisions/api-stil.md).

### Contentful för redaktionens innehåll

Guidernas brödtext och notiserna ligger i Contentful i stället för i Postgres. Alternativet var Strapi, som är öppen källkod och hade gett oss innehållsmodellen som kod i repot. Vi valde bort det för att det är en tjänst till att drifta, uppdatera och skydda. Priset är att innehållet ligger hos en leverantör med tak på gratisnivån, och att modellen inte versioneras tillsammans med koden. Bara [`contentful.js`](../api/src/cms/contentful.js) känner till Contentful, så ett byte rör inte klienten. Beslutet: [`cms.md`](decisions/cms.md).

### Rendering i webbläsaren (prestanda och struktur)

Hela Utpost ritas i webbläsaren, även guidesidorna. Alternativet var att bygga guiderna som färdiga HTML-filer (SSG), som ger bättre sökbarhet. Då måste varje publicering i Contentful starta ett nytt bygge. Efter gzip, uppdelade vyer och en rubrik som ritas direkt är startsidans LCP 2,0 s i mobilläge, och det räcker för oss. Priset är att sökmotorer får en tom sida med titeln "Vite App", och att en guide som inte finns svarar 200 i stället för 404. Beslutet: [`rendering.md`](decisions/rendering.md), mätningen: [`performance.md`](performance.md).

## 4 Kända brister och vad vi hade gjort annorlunda

**Det som inte är klart:** M11 är inte taggad. AI-granskningen finns i [#89](https://github.com/Snudde/utpost/pull/89), men utvärderingen av den är inte gjord. M12 är inte påbörjad, så `docs/known-issues.md` och `docs/demo.md` saknas. Bristerna står därför här.

| Brist | Var | Följd |
|---|---|---|
| `GET /api/tours` skickar hela användarraden | [`tours.js`](../api/src/routes/tours.js) | E-post och `password_hash` går att läsa utan inloggning |
| `GET /api/users` kräver ingen inloggning | [`users.js`](../api/src/routes/users.js) | Alla användares e-post och roll är öppna |
| Registreringen tar emot `role: "editor"` | [`auth.ts`](../api/src/routes/auth.ts) | Vem som helst kan göra sig till redaktör |
| Oväntade fel svarar med `stack` | [`app.js`](../api/src/app.js) | Anroparen ser filer och sökvägar på servern |
| `createTour` i GraphQL validerar inte indata | [`resolvers.js`](../api/src/graphql/resolvers.js) | Orimliga längder och långa texter sparas, till skillnad från i REST |
| Nya turer skrivs bara till Postgres | [`resolvers.js`](../api/src/graphql/resolvers.js) | MongoDB fylls bara av migreringen |
| Omladdning av sidan loggar ut | [`token.ts`](../client/src/lib/token.ts) | Refresh-token i en httpOnly-cookie saknas |

Staging-data är påhittad, så inga riktiga personer berörs. Det är ändå samma kod som hade gått till produktion.

**Vad vi hade gjort annorlunda:**

- **Tagit bort REST-vägarna när GraphQL ersatte dem.** Klienten använder inte längre `GET /api/tours`, och `GET /api/users` väntar på en adminsida som aldrig byggdes. Vi säkrade det vi använde och glömde det som låg kvar.
- **Väntat med MongoDB.** Vi valde två databaser för att bli av med N+1-frågorna. Det som löste dem var DataLoader, som också fungerar mot Postgres. Nu har vi två databaser att drifta, och turerna är delade mellan dem.
- **Testat vad svaren innehåller, inte bara vem som får anropa.** Testerna kontrollerar inloggningssvaret men inte turlistan, och därför var de gröna trots läckan.

## 5 Kursmålen i repot

| Kursmål | Var det syns |
|---|---|
| Fullstack 10 · Datalagring med SQL och/eller NoSQL | [`databas.md`](decisions/databas.md), [`migrate-logs.js`](../api/src/db/migrate-logs.js) |
| Fullstack 11 · GraphQL-API | [`schema.js`](../api/src/graphql/schema.js), [`loaders.js`](../api/src/graphql/loaders.js) |
| Fullstack 12 · TypeScript | [`shared/src/index.ts`](../shared/src/index.ts), [`codegen.ts`](../client/codegen.ts) |
| Fullstack 13 · AI-verktyg säkert, etiskt och hållbart | [#89](https://github.com/Snudde/utpost/pull/89): `docs/ai-in-pipeline.md` och workflowen `ai-review.yml` |
| Fullstack 14 · OWASP-sårbarheter | [`security.md`](security.md), [`routes.test.js`](../api/src/routes/routes.test.js) |
| Fullstack 15 · Tolka och anpassa AI-genererad kod | [#91](https://github.com/Snudde/utpost/pull/91): `NewTourForm.vue`, genererad och sedan anpassad |
| Fullstack 16 · Routing och state management | [`router/index.js`](../client/src/router/index.js), [`stores/auth.ts`](../client/src/stores/auth.ts) |
| Fullstack 17 · Webbtjänst i valt ramverk | [`client/src/views/`](../client/src/views), [`app.js`](../api/src/app.js) |
| Fullstack 18 · Headless CMS | [`contentful.js`](../api/src/cms/contentful.js), [`cms.md`](decisions/cms.md) |

## 6 Bidrag per person

### Benjamin Klingberg
- [#58](https://github.com/Snudde/utpost/pull/58): API:et och klienten i Docker, med compose för hela appen
- [#71](https://github.com/Snudde/utpost/pull/71): automatisk deploy till Azure Container Apps
- [#74](https://github.com/Snudde/utpost/pull/74) och [#76](https://github.com/Snudde/utpost/pull/76): bildarbetet flyttat från API:et till Azure Functions
- [#82](https://github.com/Snudde/utpost/pull/82): guidernas brödtext flyttad till Contentful
- [#86](https://github.com/Snudde/utpost/pull/86): prestandabudget i pipelinen och tre optimeringar

### Kalle Salomonsson
**FYLL I:** Kalle skriver sitt eget stycke, tre till fem PR:ar.

### Oskar Svedlund
**FYLL I:** Oskar skriver sitt eget stycke, tre till fem PR:ar.
