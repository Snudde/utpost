# Utpost

Plattform för friluftsdestinationer: redaktionella guider, och användarnas egna turer och bilder.

**I molnet:** https://utpost-staging.blackglacier-52e63275.swedencentral.azurecontainerapps.io (första besöket kan ta en minut, se [I molnet](#i-molnet))

- [Kom igång](#kom-igång)
- [Hemligheter](#hemligheter)
- [Arkitektur](#arkitektur)
- [I molnet](#i-molnet)
- [Dokumentationen](#dokumentationen)
- [Så jobbar vi](#så-jobbar-vi)

## Kom igång

Du behöver [Node.js](https://nodejs.org/) 22.18 eller senare och [Docker Desktop](https://www.docker.com/), igång.

```bash
git clone https://github.com/Snudde/utpost.git
cd utpost
cp .env.example .env
```

Filen `.env` behövs. Utan den startar appen i Docker, men det går inte att logga in.

Välj sedan ett av två sätt.

### Allt i Docker

Enklast om du bara vill köra appen.

```bash
docker compose up --build -d
```

Öppna http://localhost:3001. Databaserna fylls med testdata vid första starten, så vänta någon minut om listorna är tomma.

### Utveckla lokalt

Databaserna i Docker, API:et och klienten direkt på datorn. Ändringar i koden syns direkt.

```bash
npm install
docker compose up -d postgres mongo
npm run seed
npm run migrate:logs
npm run dev
```

Öppna http://localhost:3001. API:et svarar på http://localhost:4000/api/health. Kör du redan allt i Docker, stoppa det först med `docker compose down`, annars är port 3001 upptagen.

### Logga in

| Konto | Roll | Lösenord |
|---|---|---|
| `medlem@utpost.se` | member | `hemligt123` |
| `redaktor@utpost.se` | editor, ser utkast | `hemligt123` |

### Det som inte fungerar direkt

| Vad du ser | Varför | Så får du igång det |
|---|---|---|
| Guiderna saknar text, och inga notiser syns | Texten kommer från Contentful | Fyll i nycklarna i `.env`, se [Hemligheter](#hemligheter). Starta om API:et |
| Bilden går inte att ladda upp | Bildfunktionen körs för sig | Se nedan |
| Port 3001, 4000, 5433 eller 27017 är upptagen | Något annat använder den | Stäng det, eller kör `docker compose down` |

**Bildfunktionen** kräver [Azure Functions Core Tools](https://learn.microsoft.com/azure/azure-functions/functions-run-local) 4. Skapa filen `functions/local.settings.json`:

```json
{ "IsEncrypted": false, "Values": { "FUNCTIONS_WORKER_RUNTIME": "node", "AzureWebJobsStorage": "" } }
```

Starta den sedan i en egen terminal:

```bash
npm --prefix functions install
npm run dev:functions
```

### Testa och felsöka

```bash
npm test                 # klienten
npm run test:api         # API:et, kräver databaserna igång och fyllda
npm run lint
npm run format:check
npm run typecheck
docker compose logs -f   # loggar från containrarna
docker compose down -v   # börja om: raderar databaserna
```

## Hemligheter

Inga hemligheter ligger i repot. `.env` är undantagen från Git och får aldrig committas.

| Var | Vad | Så får du tag på det |
|---|---|---|
| `.env` på din dator | `JWT_SECRET` och adresserna till databaserna | Följer med i [`.env.example`](.env.example). Värdena gäller bara lokalt |
| `.env` på din dator | Nycklarna till Contentful | *Settings → API keys* i vårt space. Be någon i teamet om en inbjudan |
| Azure, som secrets på appen `utpost-staging` | `JWT_SECRET`, databaslösenord, nycklarna till Contentful och bildfunktionen | Skapas av skripten i [`infra/azure/`](infra/azure). Bara Benjamin och Kalle har åtkomst |
| GitHub, som secret | `ANTHROPIC_API_KEY`, för AI-granskningen | Går inte att läsa ut. Byts under *Settings → Secrets and variables → Actions* |

Pipelinen loggar in i Azure utan lösenord (OIDC). På GitHub-miljön `azure-staging` ligger bara id:n och adresser.

## Arkitektur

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

Klienten, API:et och båda databaserna kör som fyra containrar i en app i Azure. Bildfunktionen är en egen tjänst i Azure, och Contentful ligger hos leverantören. Webbläsaren pratar bara med nginx, som skickar `/graphql` och `/api` vidare till API:et. Lokalt är det samma images i Docker, men där finns databaserna kvar mellan starterna. I molnet fylls de om när appen har vilat. Skälen till varje val står i [`docs/decisions/`](docs/decisions).

| Mapp | Innehåll |
|---|---|
| [`client/`](client) | Vue, Vite, Pinia och urql |
| [`api/`](api) | Express, GraphQL Yoga, Postgres och MongoDB |
| [`shared/`](shared) | TypeScript-typer som klienten och API:et delar |
| [`functions/`](functions) | Bildfunktionen. Eget paket, installeras för sig |
| [`infra/azure/`](infra/azure) | Skript som skapar miljön i Azure |
| [`scripts/`](scripts) | Contentful, mätningar och AI-granskning |

**Databaserna lokalt:** Postgres 16 på port `5433` och MongoDB 8.2 på port `27017`. Databas, användare och lösenord är `utpost`.

## I molnet

Appen kör i Azure Container Apps och somnar när ingen använder den. Första besöket väcker den. Det tar upp till en minut, och databaserna fylls då med ny testdata.

**Så kommer en ändring dit:**

1. Öppna en PR mot `main`. Pipelinen kör lint, typer, tester, säkerhetsskanning och prestandabudget.
2. En i teamet godkänner, och PR:en mergas.
3. Pipelinen bygger images, byter dem i Azure och väntar tills `/api/health` svarar med rätt commit i fältet `sha`. Bildfunktionen deployas i ett eget jobb.

Ingen behöver göra något för hand. Jobben, felsökning och hur man rullar tillbaka står i [`docs/pipeline.md`](docs/pipeline.md).

**Sätta upp en ny miljö** görs en gång, av någon med en prenumeration i Azure: [`skapa-staging.sh`](infra/azure/skapa-staging.sh), [`identitet.sh`](infra/azure/identitet.sh), [`skapa-funktion.sh`](infra/azure/skapa-funktion.sh) och [`cms-till-staging.sh`](infra/azure/cms-till-staging.sh), i den ordningen. Varje skript börjar med hur det körs.

## Dokumentationen

| Fil | Svarar på |
|---|---|
| [`docs/decisions/`](docs/decisions) | Varför valde vi så, och vad hade fått oss att byta? |
| [`docs/known-issues.md`](docs/known-issues.md) | Vad fungerar inte som det borde? |
| [`docs/debt.md`](docs/debt.md) | Vad ärvde vi, och vad är lagat? |
| [`docs/pipeline.md`](docs/pipeline.md) | Vad kör pipelinen, och vad gör jag när den är röd? |
| [`docs/testing.md`](docs/testing.md) | Vad testar vi, och vad testar vi inte? |
| [`docs/security.md`](docs/security.md) | Hur är appen skyddad? |
| [`docs/performance.md`](docs/performance.md) | Hur snabb är appen, och var går gränsen? |
| [`docs/ai-in-pipeline.md`](docs/ai-in-pipeline.md) | Hur använder vi AI-granskningen? |
| [`docs/demo.md`](docs/demo.md) | Hur går redovisningen till? |
| [`docs/rapport.md`](docs/rapport.md) | Projektet i sin helhet |
| [`docs/underlag/`](docs/underlag) | De längre texterna och mätningarna bakom besluten |

## Så jobbar vi

**Brancher:** varje uppgift får en egen kort branch från `main`, och kommer tillbaka som en PR. `main` är skyddad, och det som ligger där kör i molnet. Vi började med en branch `dev` emellan, men har inte använt den sedan september: med databaser i Docker och tester i pipelinen behövdes den inte.

**För att en PR ska godkännas:**
- minst ett godkännande
- gröna jobb. Kvalitet, Integration och build är krav, och vi mergar inte heller med rött i Säkerhet eller Prestanda
- PR-mallen ifylld

**I övrigt:**
- Vi pushar efter varje avslutad delfunktion.
- Vi når varandra på Discord, i andra hand Slack. Svar inom två timmar på vardagar, och det är okej att ringa.
- Den som fastnar frågar i Discord när som helst, och bokar en kort stund med pardev.

## Mätningar

### Imagernas storlek (M4)
Klienten (`client/Dockerfile`) använder en multi-stage build där Node.js och `node_modules` enbart används i byggsteget, och de statiska filerna därefter serveras av `nginx:1.27-alpine`:

| Image | Storlek före M4 (Node dev-image) | Storlek efter M4 (Multi-stage Nginx) | Minskning |
|---|---|---|---|
| **utpost-client** | ~539 MB | **~73.8 MB** (under målet på 100 MB) | **-86 %** |
| **utpost-api** | ~333 MB | ~333 MB | ~333 MB (samma) |
| **nginx** | - | ~74.5MB |

### Databasfrågor före och efter DataLoader (M5)

Turlistan och turdetaljer i GraphQL mätt på seedad dev-databas och migrerad MongoDB. Siffran kommer från `extensions.databasfragor` i svaret.

| Mätning | Före (M4) | Efter (M5, DataLoader & Mongo) |
| ---------------------------------------------------------- | --------- | ------------------------------ |
| **Turlistan (50 turer, utan logs)**<br>`tours(limit: 50) { id title distanceM user { displayName } guide { title } photos { id } }` | 139 | **4** (Postgres) |
| **Turlistan (50 turer, med logs)**<br>`tours(limit: 50) { id title user { displayName } guide { title } photos { id } logs { recordedAt } }` | 189 | **5** (4 Postgres + 1 Mongo) |
| **Turdetalj (en tur med alla mätpunkter)**<br>`tour(id: 1) { id title logs { recordedAt lat elevationM } }` | 2 | **2** (1 Postgres + 1 Mongo) |

- **Turlistan utan logs:**
  - **Före:** 1 + 50 user + 38 guide + 50 photos = 139 frågor – en fråga per tur och relation (N+1).
  - **Efter:** 1 tours + 1 user + 1 guide + 1 photos = 4 frågor – varje loader samlar alla id:n i en `where … = any($1)`.
- **Turlistan med logs:**
  - **Före:** 139 + 50 frågor mot Postgres `tour_logs` = 189 frågor.
  - **Efter:** 4 frågor i Postgres + 1 batchfråga i MongoDB (`mongoFind('tours', { tour_id: { $in: [...] } })`) = 5 frågor.
- **Turdetalj:**
  - 1 fråga i Postgres (`select * from tours where id = $1`) + 1 fråga i MongoDB via DataLoader (`mongoFind` på turen med inbäddade loggar).
