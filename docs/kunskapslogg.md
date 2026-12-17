## Vecka 38 – Ramverket och arbetssättet
**Kursmål:** Fullstack 4

### Vad jag förstått
Fullstack 4: Jag har lärt mig några grundläggande skillnader som Vue har jämtemot React.
Vi fick prova omvandla en simpel React-app till att använda Vue (separat repo).
Jag har även lärt mig om flera etablerade Git-workflows så som GitHubFlow, GitFlow och Trunk-based

### Var det syns i mitt arbete
Fullstack 4: sektionen Branchstrategi i `docs/README.md/`

### Kvar att förstå
Fler grundläggande Vue-funktioner och hur de jämförs med React.

### Siktar på VG
Nej. (Gäller bara Cloud 12–13 och Fullstack 19–20.)

## Vecka 39 – Routing, state och den första pipelinen
**Kursmål:** Fullstack 5, Cloud 3 och 10

### Vad jag förstått
Fullstack 5: Jag har lärt mig att sätta upp nya workspaces och att lägga till script i `package.json` som gör det enklare att flytta över från web till client. Jag har också sett hur syntaxen skiljer sig mellan Vue Router och React Router, och fått en första överblick av Pinia och vad det används till.

Cloud 3 och 10: Tillsammans i gruppen byggde vi en pipeline från grunden där vi körde linter och formatter som steg, och kombinerade det med branch protection rules.

### Var det syns i mitt arbete
**Branches jag jobbat i:** "m1-vue-client", "cleanup-starter-code", "pipeline-test", "prettier-correction", "script-changes", "header"

Jag flyttade in Vue-klienten som ett eget workspace (`client/`), rensade bort startkoden och lade till ett script i root-`package.json` som startar API och klient samtidigt. Jag fixade lint- och prettierfel så att pipelinen gick igenom, och byggde `TourDetailsView` med routes och en egen Header-komponent.

### Kvar att förstå
Jag vill förstå Pinia bättre på djupet, och även hur man bygger en mer robust pipeline.


## Vecka 40 – TypeScript genom stacken och kvalitetssäkring
**Kursmål:** Fullstack 3 och 12, Cloud 5 och 6

### Vad jag förstått
Fullstack 3 och 12: Mycket repetition av TypeScript, där vi lade gemensamma typer i `/shared` som används av både backend och frontend. Jag har fått bättre koll på hur man skapar en store och varför man använder Pinia. Jag har också lärt mig om olika sorters tester – enhetstester, komponenttester och end-to-end – och hur de hänger ihop i testpyramiden.

Cloud 5 och 6: Jag förstår pipelines bättre nu och hur man lägger till typecheck som ett eget jobb.

### Var det syns i mitt arbete
**Branches jag jobbat i:** "import-errors", "adding-tests", "ci-typecheck", "testing-document", "debt-3-delete-auth"

Jag rättade importfel efter TypeScript-omvandlingen och lade till tester för kantfall i `elevationGain` och komponenttester för `GuideDetail`. Jag lade in typecheck som ett jobb i pipelinen, skrev första versionen av testdokumentet och åtgärdade skuld #3 med ett regressionstest som först failade (DELETE utan inloggning) och sedan en fix.

### Kvar att förstå
Jag vill bli säkrare på typer, särskilt hur de används i backend. Jag vill också förstå hur en store kan användas i fler olika situationer, och lära mig mer om regressionstester.


## Vecka 41 – NoSQL och containrar
**Kursmål:** Fullstack 1, 10 och 19, Cloud 4 och 7

### Vad jag förstått
Fullstack 1, 10 och 19: Jag har fått en grundförståelse för NoSQL-databaser och vad de är till för, samt för- och nackdelar med SQL jämfört med NoSQL.

Cloud 4 och 7: Jag har lärt mig Docker från Dockerfile till docker-compose, och varför docker-compose är smidigt när man vill starta flera containrar på en gång. Jag förstår också problemet med att alla i teamet kör allt lokalt med olika versioner av paket.

### Var det syns i mitt arbete
**Branches jag jobbat i:** "mongo-config"

Jag lade till MongoDB i utvecklingsmiljön och health-checks för båda databaserna i API:t.

### Kvar att förstå
Jag vill öva mer praktiskt på NoSQL och MongoDB. När det gäller Docker vill jag lära mig hur man minskar storleken på images och hur man bygger en image i en pipeline.


## Vecka 42 – GraphQL-API v1
**Kursmål:** Fullstack 2, 11 och 19, Cloud 3, 4 och 10

### Vad jag förstått
Fullstack 2, 11 och 19: Jag har fått en överblick av vad GraphQL är och när det passar att använda. Jag förstår hur man kan kombinera ett REST-API med GraphQL och vad den arkitekturen innebär, och hur arkitekturval påverkar både datalagring och prestanda.

Cloud 3, 4 och 10: Jag har lärt mig hur man gör images mindre med multi-stage builds och nginx i en Dockerfile, och hur man bygger och paketerar container-images i en pipeline så att de senare kan driftsättas i molnet.

### Var det syns i mitt arbete
**Branches jag jobbat i:** "graphql-fix"

Jag flyttade GraphQL-installationen till `api`-mappen och skrev första versionen av dokumentet om API-stil.

### Kvar att förstå
Jag vill förstå GraphQL bättre i praktiken, till exempel hur man skriver resolvers och mutationer. Jag vill också lära mig hur man bygger ett stabilt GraphQL-API och hur man löser N+1-problemet.
