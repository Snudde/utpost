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

Pipelinen gick till slut igenom, men jag rättade lint- och prettierfelen ett i taget utan att riktigt förstå varför de uppstod. Jag vill därför läsa på mer om hur ESLint och Prettier är konfigurerade. Pinia har jag mest sett i genomgångar hittills, så nästa steg är att testa en egen store i en vy.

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

Jag vill bli säkrare på typer, framför allt hur de används i backend. Jag vill också förstå fler användningsområden för stores och lära mig mer om regressionstester.

## Vecka 41 – NoSQL och containrar

**Kursmål:** Fullstack 1, 10 och 19, Cloud 4 och 7

### Vad jag förstått

Fullstack 1, 10 och 19: Jag har fått en grundläggande förståelse för NoSQL-databaser, vad de används till och vilka för- och nackdelar de har jämfört med SQL.

Cloud 4 och 7: Jag har lärt mig grunderna i Docker, från Dockerfile till docker-compose. Jag förstår också varför docker-compose är smidigt när man vill starta flera containrar samtidigt. Vi gick även igenom problemen med att alla i ett team kör projektet lokalt med olika paketversioner.

### Var det syns i mitt arbete

Fullstack 1, 10 och 19: PR #53, MongoDB-anslutning i `api/src/db/mongo.js` och health-checks för båda databaserna i `api/src/app.js`.

Cloud 4 och 7: PR #53, MongoDB som tjänst i `docker-compose.dev.yml`.

### Kvar att förstå

Jag vill få mer praktisk erfarenhet av NoSQL och MongoDB. Med Docker vill jag lära mig mer om hur man minskar storleken på images och bygger dem direkt i en pipeline.

## Vecka 42 – GraphQL-API v1

**Kursmål:** Fullstack 2, 11 och 19, Cloud 3, 4 och 10

### Vad jag förstått

Fullstack 2, 11 och 19: Jag har fått en grundläggande förståelse för GraphQL och när det kan vara användbart. Jag förstår hur REST och GraphQL kan kombineras och hur arkitekturval påverkar datalagring och prestanda.

Cloud 3, 4 och 10: Jag har lärt mig att minska storleken på Docker-images med multi-stage builds och nginx. Jag har även fått en bättre förståelse för hur container-images byggs och paketeras i en pipeline inför driftsättning i molnet.

### Var det syns i mitt arbete

Fullstack 2, 11 och 19: PR #63, GraphQL flyttat till `api/package.json` och första versionen av `docs/decisions/api-stil.md`.

Cloud 3, 4 och 10: Inget eget PR den här veckan.

### Kvar att förstå

När jag flyttade GraphQL till `api`-mappen insåg jag att jag fortfarande är osäker på när vi bör använda REST respektive GraphQL i vårt API. Det vill jag förstå bättre.

Jag vill även hitta ett sätt att hålla dokumentationen om API-stil uppdaterad när schemat ändras, så att den inte blir inaktuell.
