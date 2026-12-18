# Utpost: rapport

Teamrepo: [Snudde/utpost](https://github.com/Snudde/utpost) · Skriven mot taggen `M12` · I teamet: Benjamin Klingberg, Kalle Salomonsson, Oskar Svedlund

## 1 Utpost före och efter

Skuldtabellen ur [`docs/debt.md`](debt.md). Tio av tolv är betalda, två delvis.

| #   | Skulden vi ärvde                 | Status | Var det syns                                                                                                                                                                |
| --- | -------------------------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Hemligheter hårdkodade i koden   | Delvis | Staging har en egen nyckel, [`skapa-staging.sh`](../infra/azure/skapa-staging.sh). Men [`config.js`](../api/src/config.js) har ett reservvärde, så API:et startar även utan |
| 2   | SQL-injektion i sök              | Betald | [`guides.ts`](../api/src/routes/guides.ts). [#80](https://github.com/Snudde/utpost/pull/80) visar att testet blir rött utan fixen                                           |
| 3   | Radera tur utan inloggning       | Betald | [`tours.js`](../api/src/routes/tours.js), [#49](https://github.com/Snudde/utpost/pull/49)                                                                                   |
| 4   | Bildmått utan gräns              | Betald | [`photos.js`](../api/src/routes/photos.js), [#76](https://github.com/Snudde/utpost/pull/76)                                                                                 |
| 5   | Lösenord i klartext              | Betald | Hashas med scrypt i [`password.js`](../api/src/lib/password.js). Hashen läckte i ett REST-svar tills [#93](https://github.com/Snudde/utpost/pull/93)                        |
| 6   | Bildbehandling blockerar servern | Betald | [`functions/`](../functions/src/process-image.js), [#74](https://github.com/Snudde/utpost/pull/74): längsta health-svaret under last gick från 696 till 8 ms                |
| 7   | JWT i 30 dagar i localStorage    | Delvis | 1 timme och bara i minnet ([`token.ts`](../client/src/lib/token.ts)), men går inte att återkalla                                                                            |
| 8   | N+1-frågor i turlistan           | Betald | 139 frågor blev 4 i GraphQL ([#66](https://github.com/Snudde/utpost/pull/66)). REST-listan är borttagen i [#93](https://github.com/Snudde/utpost/pull/93)                   |
| 9   | Fel sväljs och anrop hänger      | Betald | Felhanteraren i [`app.js`](../api/src/app.js) och [`wrap.js`](../api/src/lib/wrap.js), [#77](https://github.com/Snudde/utpost/pull/77)                                      |
| 10  | Duplicerad, oanvänd komponent    | Betald | Hela React-klienten är borttagen i [#73](https://github.com/Snudde/utpost/pull/73)                                                                                          |
| 11  | Saknad höjd räknas som havsnivå  | Betald | [`tours.ts`](../client/src/lib/tours.ts) och [`tours.test.ts`](../client/src/lib/tours.test.ts)                                                                             |
| 12  | Ingen dokumentation om varför    | Betald | [`docs/decisions/`](decisions/) och [README](../README.md)                                                                                                                  |

## 2 Arkitekturen i dag

```mermaid
flowchart LR
  B["Webbläsaren"] --> K
  subgraph ACA["Azure Container Apps: utpost-staging"]
    K["Klienten: Vue i nginx"]
    A["API:et: Express och GraphQL Yoga"]
    P[("Postgres")]
    M[("MongoDB")]
  end
  K -->|"/graphql och /api"| A
  A -->|"användare, guider, turer"| P
  A -->|"mätpunkter"| M
  A -->|"guidetext och notiser"| C["Contentful"]
  C -->|"webhook vid publicering"| A
  A -->|"bildens mått"| F["Azure Functions: process-image"]
  G["GitHub Actions"] -->|"bygger images"| R["GHCR"]
  R -->|"images"| ACA
  G -->|"deploy"| ACA
  G -->|"deploy"| F
```

Klienten, API:et och båda databaserna kör som fyra containrar i en app i Azure, medan bildfunktionen är en egen tjänst och Contentful ligger hos leverantören. Webbläsaren pratar bara med nginx, som skickar `/graphql` och `/api` vidare till API:et. Listor och sammansatta vyer läses med GraphQL, medan inloggning, bilder och turens sida använder REST. Användare, guider, turer och bilduppgifter ligger i Postgres, och MongoDB har en kopia av mätpunkterna som bara GraphQL läser. Lokalt är det samma images i Docker, men där finns databaserna kvar mellan starterna, medan de i molnet fylls om när appen har vilat. Pipelinen kontrollerar varje PR, och efter merge blir deployen grön först när `/api/health` svarar med rätt commit ([`pipeline.md`](pipeline.md)). Skälen till varje val står i [`docs/decisions/`](decisions/).

## 3 Tre beslut vi står för

### GraphQL bredvid REST

Vi läser listor och sammansatta vyer med GraphQL och behåller REST för inloggning, uppladdning och hälsokontroll. Alternativet var att bara ha REST och bygga smalare endpoints för varje vy. Det hade gått, men varje ny vy hade krävt en ändring i API:et. Med GraphQL gick turlistan från 282 kB till 7 kB. Priset är två vägar in till samma data, och båda måste skyddas. Det har vi redan fått betala: GraphQL kan inte lämna ut lösenordshashen, men den gamla REST-listan gjorde det tills vi tog bort den i [#93](https://github.com/Snudde/utpost/pull/93). Beslutet: [`api-stil.md`](decisions/api-stil.md).

### Contentful för redaktionens innehåll

Guidernas brödtext och notiserna ligger i Contentful i stället för i Postgres. Alternativet var Strapi, som är öppen källkod och hade gett oss innehållsmodellen som kod i repot. Vi valde bort det för att det är en tjänst till att drifta, uppdatera och skydda. Priset är att innehållet ligger hos en leverantör med tak på gratisnivån, och att modellen inte versioneras tillsammans med koden. Bara [`contentful.js`](../api/src/cms/contentful.js) känner till Contentful, så ett byte rör inte klienten. Beslutet: [`cms.md`](decisions/cms.md).

### Rendering i webbläsaren (prestanda och struktur)

Hela Utpost ritas i webbläsaren, även guidesidorna. Alternativet var att bygga guiderna som färdiga HTML-filer (SSG), som ger bättre sökbarhet. Då måste varje publicering i Contentful starta ett nytt bygge. Efter gzip, uppdelade vyer och en rubrik som ritas direkt är startsidans LCP 2,0 s i mobilläge, och det räcker för oss. Priset är att sökmotorer får en tom sida med titeln "Vite App", och att en guide som inte finns svarar 200 i stället för 404. Beslutet: [`rendering.md`](decisions/rendering.md), mätningen: [`performance.md`](performance.md).

## 4 Kända brister och vad vi hade gjort annorlunda

Ingen känd brist är kritisk. Hela listan, med skälet till att var och en inte stoppar `v1.0`, står i [`known-issues.md`](known-issues.md). De viktigaste:

| Brist                                                        | Följd                                                                                           |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Databaserna fylls om när appen har vilat                     | Turer och konton som någon har skapat försvinner. Det är valt för staging, där allt är testdata |
| API:et startar utan `JWT_SECRET`                             | Glöms den i en ny miljö används nyckeln som står i koden. Staging har en egen                   |
| En token går inte att återkalla, och en omladdning loggar ut | Refresh-token i en httpOnly-cookie saknas                                                       |
| Opublicerade guider syns i listan                            | 5 av 40 guider i testdatan går att läsa fast de inte är publicerade                             |
| Nya turer skrivs bara till Postgres                          | MongoDB fylls bara av migreringen                                                               |
| AI-granskningen är bara bedömd på fyra punkter (M11)         | Två var träffar. Det är för få för att säga hur ofta den har rätt                               |

Strax före `M12` stängde vi fyra säkerhetshål i [#93](https://github.com/Snudde/utpost/pull/93): två REST-vägar som lämnade ut personuppgifter, en registrering där vem som helst kunde bli redaktör och felsvar som visade filer på servern.

**Vad vi hade gjort annorlunda:**

- **Tagit bort REST-vägarna när GraphQL ersatte dem.** I oktober skrev vi i [`api-stil.md`](underlag/api-stil.md) att `GET /api/tours` lämnade ut lösenordshashen. Klienten slutade använda den, men vi tog inte bort den förrän i december.
- **Väntat med MongoDB.** Vi valde två databaser för att bli av med N+1-frågorna. Det som löste dem var DataLoader, som också fungerar mot Postgres. Nu har vi två databaser att drifta, och turerna är delade mellan dem.
- **Testat vad svaren innehåller, inte bara vem som får anropa.** Testerna kontrollerade inloggningssvaret men inte turlistan, och därför var de gröna trots läckan.

## 5 Kursmålen i repot

| Kursmål                                               | Var det syns                                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Fullstack 10 · Datalagring med SQL och/eller NoSQL    | [`databas.md`](decisions/databas.md), [`migrate-logs.js`](../api/src/db/migrate-logs.js)                 |
| Fullstack 11 · GraphQL-API                            | [`schema.js`](../api/src/graphql/schema.js), [`loaders.js`](../api/src/graphql/loaders.js)               |
| Fullstack 12 · TypeScript                             | [`shared/src/index.ts`](../shared/src/index.ts), [`codegen.ts`](../client/codegen.ts)                    |
| Fullstack 13 · AI-verktyg säkert, etiskt och hållbart | [#89](https://github.com/Snudde/utpost/pull/89): `docs/ai-in-pipeline.md` och workflowen `ai-review.yml` |
| Fullstack 14 · OWASP-sårbarheter                      | [`security.md`](security.md), [`routes.test.js`](../api/src/routes/routes.test.js)                       |
| Fullstack 15 · Tolka och anpassa AI-genererad kod     | [#91](https://github.com/Snudde/utpost/pull/91): `NewTourForm.vue`, genererad och sedan anpassad         |
| Fullstack 16 · Routing och state management           | [`router/index.js`](../client/src/router/index.js), [`stores/auth.ts`](../client/src/stores/auth.ts)     |
| Fullstack 17 · Webbtjänst i valt ramverk              | [`client/src/views/`](../client/src/views), [`app.js`](../api/src/app.js)                                |
| Fullstack 18 · Headless CMS                           | [`contentful.js`](../api/src/cms/contentful.js), [`cms.md`](decisions/cms.md)                            |

## 6 Bidrag per person

### Benjamin Klingberg

- [#58](https://github.com/Snudde/utpost/pull/58): API:et och klienten i Docker, med compose för hela appen
- [#71](https://github.com/Snudde/utpost/pull/71): automatisk deploy till Azure Container Apps
- [#74](https://github.com/Snudde/utpost/pull/74) och [#76](https://github.com/Snudde/utpost/pull/76): bildarbetet flyttat från API:et till Azure Functions
- [#82](https://github.com/Snudde/utpost/pull/82): guidernas brödtext flyttad till Contentful
- [#86](https://github.com/Snudde/utpost/pull/86): prestandabudget i pipelinen och tre optimeringar

### Kalle Salomonsson

- [#66](https://github.com/Snudde/utpost/pull/66): DataLoader i GraphQL-API:et, som tog turlistan från 139 databasfrågor till 4
- [#68](https://github.com/Snudde/utpost/pull/68): urql och codegen i klienten, med typer genererade ur schemat
- [#73](https://github.com/Snudde/utpost/pull/73): beslutet om hosting i `hosting.md`, och den gamla React-klienten borttagen
- [#77](https://github.com/Snudde/utpost/pull/77) och [#80](https://github.com/Snudde/utpost/pull/80): inloggning och skyddade routes i klienten, och säkerhetstester som visades röda före fixen och gröna efter
- [#83](https://github.com/Snudde/utpost/pull/83) och [#84](https://github.com/Snudde/utpost/pull/84): webhook-testerna för CMS:et och beslutet Contentful mot Strapi i `cms.md`

### Oskar Svedlund

- [#78](https://github.com/Snudde/utpost/pull/78): M8 krävde en röd pull request för att visa att pipelinen får blocka.
- [#62](https://github.com/Snudde/utpost/pull/62): GraphQL Yoga i API:et (schema, resolvers och server) samt kopplade startsidan i Vue-klienten till ett GraphQL-anrop med delade typer och tester
- [#55](https://github.com/Snudde/utpost/pull/55): Documentation för decision