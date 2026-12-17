## Vecka 38 – Ramverket och arbetssättet

**Kursmål:** Fullstack 4

### Vad jag förstått

Fullstack 4: Jag har lärt mig några grundläggande skillnader mellan Vue och React. Vi fick också testa att bygga om en enkel React-app till Vue (separat repo).

Jag har även gått igenom några etablerade Git-workflows, som GitHub Flow, Git Flow och Trunk-based Development.

### Var det syns i mitt arbete

Fullstack 4: PR #3, PR-mall i `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CODEOWNERS` och uppstädad `README.md`. Branchstrategin finns i sektionen Branchstrategi i `README.md`.

### Kvar att förstå

Jag vill lära mig fler grundläggande Vue-funktioner och förstå hur de skiljer sig från React.

### Siktar på VG

Nej. (Gäller bara Cloud 12–13 och Fullstack 19–20.)

## Vecka 39 – Routing, state och den första pipelinen

**Kursmål:** Fullstack 5, Cloud 3 och 10

### Vad jag förstått

Fullstack 5: Jag har lärt mig att sätta upp workspaces och lägga till scripts i `package.json` för att enklare kunna köra både web och client. Jag har även kollat på skillnaderna mellan Vue Router och React Router, samt fått en första introduktion till Pinia och dess användningsområden.

Cloud 3 och 10: Vi byggde en pipeline från grunden i gruppen. Den kör bland annat linter och formatter och är kopplad till branch protection rules.

### Var det syns i mitt arbete

Fullstack 5: PR #27, Vue-klienten som eget workspace i `client/`. PR #31, bortrensad startkod och en första `ToursView`. PR #34, script i root-`package.json` som startar API och klient samtidigt. PR #38, `ToursDetailView` med routes i `client/src/router/index.js` och en egen Header-komponent.

Cloud 3 och 10: PR #30 och PR #29, lint- och prettierfixar i `client/eslint.config.js`, `client/.prettierrc.json` och `.github/workflows/ci.yml` så att pipelinen gick igenom.

### Kvar att förstå

Pipelinen gick till slut igenom, men jag rättade lint- och prettierfelen ett i taget utan att riktigt förstå varför de uppstod. Jag vill därför läsa på mer om hur ESLint och Prettier är konfigurerade.

## Vecka 40 – TypeScript genom stacken och kvalitetssäkring

**Kursmål:** Fullstack 3 och 12, Cloud 5 och 6

### Vad jag förstått

Fullstack 3 och 12: Att skriva egna tester gjorde testpyramiden mycket tydligare. Jag skrev API-tester med Vitest och Supertest. För att kunna testa API:t behövde jag separera och exportera `app` från själva serverstarten. Det gav mig en bättre förståelse för hur man skriver kod som är enkel att testa.

Jag skrev även enhetstester för kantfall i `elevationGain` och komponenttester för `GuideDetail`. För skuld #3 började jag med ett regressionstest som skulle misslyckas. Efter att jag fixat buggen gick testet igenom. Det blev ett bra exempel på varför man testar en bugg innan man åtgärdar den.

Cloud 5 och 6: Jag lade till typecheck i pipelinen och såg till att den failar om inga tester hittas. På så sätt kan inte ett tomt teststeg bli grönt av misstag.

### Var det syns i mitt arbete

Fullstack 3 och 12: PR #43, rättade importfel i `api/src/routes/`. PR #44, kantfall i `client/src/lib/tours.test.ts` och komponenttester i `client/src/components/GuideDetail.test.ts`. PR #49, skuld #3 med `app` utbruten till `api/src/app.js` och regressionstest i `api/src/routes/tours.test.js`. PR #46, första versionen av `docs/testing.md`.

Cloud 5 och 6: PR #45, typecheck i `.github/workflows/ci.yml` som failar när inga tester hittas.

### Kvar att förstå

Jag vill bli säkrare på typer, framför allt hur de används i backend. Jag vill också förstå mer om regressionstester.

## Vecka 41 – NoSQL och containrar

**Kursmål:** Fullstack 1, 10 och 19, Cloud 4 och 7

### Vad jag förstått

Fullstack 1, 10 och 19: Jag har fått en grundläggande förståelse för NoSQL-databaser, vad de används till och vilka för- och nackdelar de har jämfört med SQL.

Cloud 4 och 7: Jag har lärt mig grunderna i Docker, från Dockerfile till docker-compose. Jag förstår också varför docker-compose är smidigt när man vill starta flera containrar samtidigt. Vi gick även igenom problemen med att alla i ett team kör projektet lokalt med olika paketversioner.

### Var det syns i mitt arbete

Fullstack 1, 10 och 19: PR #53, MongoDB-anslutning i `api/src/db/mongo.js` och health-checks för båda databaserna i `api/src/app.js`.

Cloud 4 och 7: PR #53, MongoDB som tjänst i `docker-compose.dev.yml`.

### Kvar att förstå

Jag vill få mer praktisk erfarenhet av NoSQL och MongoDB.

## Vecka 42 – GraphQL-API v1

**Kursmål:** Fullstack 2, 11 och 19, Cloud 3, 4 och 10

### Vad jag förstått

Fullstack 2, 11 och 19: Har fått en grundläggande förståelse för GraphQL och när det kan vara användbart. Jag förstår lite om hur REST och GraphQL kan kombineras och hur arkitekturval påverkar datalagring och prestanda.

Cloud 3, 4 och 10: Lärt mig att minska storleken på Docker-images med multi-stage builds och nginx. Jag har även fått en bättre förståelse för hur container-images byggs och paketeras i en pipeline inför driftsättning i molnet.

### Var det syns i mitt arbete

Fullstack 2, 11 och 19: PR #63, GraphQL flyttat till `api/package.json` och första versionen av `docs/decisions/api-stil.md`.

Cloud 3, 4 och 10: Inget eget PR den här veckan, men mob-kodade i brancherna "docker-image-pipeline, m4-final-docs".

### Kvar att förstå

När jag flyttade GraphQL till `api`-mappen insåg jag att jag fortfarande är osäker på när vi bör använda REST respektive GraphQL i vårt API. Det vill jag förstå bättre.

## Vecka 43 – GraphQL i klienten

**Kursmål:** Fri post

### Vad jag förstått

Tidigare trodde jag att GraphQL i klienten mest handlade om att skicka queries i stället för att anropa REST-URL:er. När jag kopplade in urql och codegen insåg jag att en stor fördel är de genererade typerna. Codegen läser schemat och mina queries och skapar TypeScript-typer för svaren.

På serversidan lade jag till DataLoader och mätte antalet databasfrågor. Då blev N+1-problemet tydligt. Utan DataLoader gjordes en fråga per tur i listan i stället för en samlad fråga.

### Var det syns i mitt arbete

PR #66: DataLoader i `api/src/graphql/loaders.js` och mätningen av frågor i `README.md`. Turlistan gick från 139 databasfrågor till 4, vilket även dokumenteras i `docs/rapport.md` under skuld 8.

PR #68: urql och codegen i klienten (`client/codegen.ts`, `client/src/urql.ts` och genererade typer i `client/src/gql/`). Även nya testhjälpare i `client/src/test-urql.ts`.

PR #70: Turlistan i `ToursView.vue` flyttad till urql, med tester i `ToursView.test.ts`.

### Kvar att förstå

Jag vill förstå bättre hur urql:s cache fungerar och när den hämtar om data, till exempel efter en mutation.

## Vecka 44 – Hosting och moln

**Kursmål:** Cloud 1

### Vad jag förstått

Cloud 1: Jag trodde tidigare att hosting mest handlade om att välja molnleverantör. Nu förstår jag bättre hur mycket ansvar man själv behöver ta beroende på lösning.

Med Azure Container Apps sköter Azure servrar, OS och skalning. Vi ansvarar själva för Postgres och MongoDB, som körs som sidecar-containrar utan backup eller volymer. Att appen kan skala till noll gör staging nästan gratis, men innebär också att en kallstart seedar en tom databas.

Jag förstår även varför pipelinen använder OIDC för att logga in i Azure i stället för ett sparat lösenord.

### Var det syns i mitt arbete

Cloud 1: PR #73, `docs/decisions/hosting.md` med jämförelsen av olika alternativ. Jag tog även bort den gamla React-klienten `web/` och flyttade profilsidan till `client/src/views/ProfileView.vue`.

PR #72: Ett steg i `.github/workflows/ci.yml` som hämtar staging-URL:en från Azure om `AZURE_URL` saknas. Det gör att smoke-testet inte körs mot en tom adress.

### Kvar att förstå

Jag vill förstå vad det skulle innebära att köra databaserna som managed-tjänster i stället för sidecars, både kostnadsmässigt och tekniskt.

## Vecka 45 – Serverless

**Kursmål:** Cloud 2

### Vad jag förstått

Cloud 2: Bildbearbetningen låg tidigare direkt i API:ets request-tråd. När flera bilder laddades upp samtidigt fick även `/api/health` vänta.

Genom att flytta bildbearbetningen till en Azure Function kan arbetet skalas separat, samtidigt som API:et fortsätter svara snabbt. Mätningen i `serverless.md` visar att uppladdningen tar längre tid, men att health-anropen gick från cirka 700 ms till under 10 ms.

Det visar att serverless inte alltid är snabbare, utan handlar om att hitta rätt lösning för rätt typ av arbete.

### Var det syns i mitt arbete

Cloud 2: Inget eget PR den här veckan, men jag mob-kodade med Benjamin i M7-brancherna "azure-function", "upload-image-azure" och "m7-implementations".

PR #74: Funktionen `process-image` i `functions/src/process-image.js`, bildkoden i `functions/src/image.js`, infra i `infra/azure/skapa-funktion.sh` och mätskriptet `scripts/mat-upload.mjs`.

PR #75: Deploy-jobbet för funktionen i `.github/workflows/ci.yml`.

PR #76: `api/src/routes/photos.js` som anropar funktionen, uppladdningen i `client/src/views/ToursDetailView.vue` och mätningen före och efter i `docs/decisions/serverless.md`.

### Kvar att förstå

Jag vill förstå hur kallstarter i Flex Consumption påverkar svarstiderna i praktiken.

## Vecka 46 – OWASP

**Kursmål:** Fullstack 8

### Vad jag förstått

Fullstack 8: En viktig lärdom är att säkerhetskontroller måste göras på servern. Det räcker inte att klientens router döljer en sida, eftersom API:et fortfarande kan anropas direkt.

Jag fick också se hur man kan testa att en säkerhetsfix faktiskt fungerar. Vi tog bort tre fixar: SQL injection i sökningen, saknad ägarkontroll på PATCH och saknad id-validering. Då blev testerna röda. När vi lade tillbaka fixarna blev de gröna igen.

### Var det syns i mitt arbete

Fullstack 8: PR #77, inloggning och skyddade routes i klienten (`client/src/stores/auth.ts`, `client/src/router/index.js`) med tillhörande tester.

PR #80: Röda och gröna testkörningar för A05, A01 och A10 i `api/src/routes/guides.ts` och `api/src/routes/tours.js`, dokumenterade i `docs/security.md`.

### Kvar att förstå

Jag vill bli bättre på att hitta behörighetsbrister som våra befintliga tester inte fångar.

## Vecka 47 – Headless CMS

**Kursmål:** Fullstack 9

### Vad jag förstått

Fullstack 9: Ett headless CMS gör att redaktionen kan uppdatera guider och notiser utan att en utvecklare behöver göra en deploy. Innehållet hämtas via ett API i stället för att lagras som HTML i databasen.

Vi valde Contentful framför Strapi eftersom det inte kräver någon egen drift. Nackdelen är att innehållsmodellen inte ligger som kod i repot.

Jag lärde mig även hur en webhook kan tömma cachen när nytt innehåll publiceras. Genom att skriva testerna först fick jag en tydligare bild av vad routen behövde göra.

### Var det syns i mitt arbete

Fullstack 9: PR #81, CMS-delen från labben in i repot (`client/src/components/RichText.vue`, `NoticeList.vue` och `scripts/cms-setup.mjs`).

PR #83: Fyra webhook-tester i `api/src/routes/cms.test.js`, som var röda innan routen implementerades.

PR #84: `docs/decisions/cms.md` med jämförelsen mellan Contentful och Strapi samt innehållsmodellen.

PR #85: Fasta guider i `api/src/db/seed.js` så att staging matchar innehållet i Contentful, samt `scripts/cms-rensa-guider.mjs`.

### Kvar att förstå

Jag vill lära mig mer om hur man hanterar utkast och förhandsvisning via preview-API:et på ett säkert sätt i klienten.

## Vecka 48 – Rendering, prestanda och struktur

**Kursmål:** Fullstack 6 och 7

### Vad jag förstått

Fullstack 6: Vår app är en SPA med CSR. Nginx skickar samma tomma `index.html` för alla sidor och innehållet ritas upp först när JavaScript har laddats. SSR och SSG ger färdig HTML direkt, vilket är bättre för SEO. Det kräver däremot en ny server eller ett ombygge när innehållet ändras. Efter våra optimeringar bedömde vi att CSR räckte för projektet.

Fullstack 7: Prestanda behöver mätas före och efter en ändring för att se om den gjort någon skillnad. Vi använde gzip i nginx, lazy-loading av vyer och såg till att rubriken renderas direkt utan att vänta på data. Det förbättrade både filstorleken och LCP. Vi lade även till en prestandabudget i CI som stoppar PR:er om sidan blir för tung.

### Var det syns i mitt arbete

Fullstack 6: Inget eget PR, men jag mob-kodade med Benjamin i "m10-documentation". PR #87: `docs/decisions/rendering.md` med jämförelsen mellan CSR, SSR och SSG.

Fullstack 7: Mob-kodning i "m10-matning".

PR #86: Lighthouse-mätningen i `scripts/perf.mjs` med före-värdet i `perf-fore.json`, budgeten i `lighthouserc.json` och jobbet Prestanda i `.github/workflows/ci.yml`. Optimeringarna bestod av gzip i `client/nginx.conf.template`, lazy-loading i `client/src/router/index.js` och direkt rendering av rubriken i `client/src/views/HomeView.vue`.

PR #87: Före- och eftervärdena i `docs/performance.md`.

### Kvar att förstå

Jag vill förstå när SEO är tillräckligt viktigt för att SSR ska vara värt den extra driften.

## Vecka 49 – AI i flödet

**Kursmål:** Fullstack 19

### Vad jag förstått

Fullstack 19: Jag har använt Claude Code som stöd i flera PR:er. Commits med AI-stöd är märkta med `Co-Authored-By`.

Min erfarenhet är att AI är bra på att föreslå kod och tester, men att jag själv måste förstå och granska resultatet. I teamets AI-granskning av PR:er får modellen bara lämna kommentarer och inte stoppa en merge.

Eftersom modellen bara ser diffen kan den missa problem i filer som inte ändrats. Ett exempel var att urql-klienten inte skickade någon token.

### Var det syns i mitt arbete

Fullstack 19: Commits med AI-stöd i bland annat PR #68, #72, #80, #83 och #84 (märkta `Co-Authored-By`).

Jag mergade även PR #89 med AI-granskningen i pipelinen. Beslutet finns dokumenterat i `docs/decisions/ai-granskning.md`.

### Kvar att förstå

Jag vill hitta ett sätt att mäta om AI-granskningens kommentarer faktiskt är relevanta eller mest skapar brus.
