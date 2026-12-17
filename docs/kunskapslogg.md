## Vecka 38 – Ramverket och arbetssättet

**Kursmål:** Fullstack 4

### Vad jag förstått

Fullstack 4: Jag har lärt mig några grundläggande skillnader mellan Vue och React. Vi fick också testa att bygga om en enkel React-app till Vue (separat repo).

Jag har även gått igenom några etablerade Git-workflows, som GitHub Flow, Git Flow och Trunk-based Development.

### Var det syns i mitt arbete

Fullstack 4: Sektionen Branchstrategi i `docs/README.md`.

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

**Branches jag jobbat i:** "m1-vue-client", "cleanup-starter-code", "pipeline-test", "prettier-correction", "script-changes", "header"

Jag flyttade in Vue-klienten som ett eget workspace (`client/`) och rensade bort startkoden. Jag lade även till ett script i root-`package.json` som startar API och klient samtidigt. Utöver det fixade jag lint- och prettierfel och byggde `TourDetailsView` med tillhörande routes och en egen Header-komponent.

### Kvar att förstå

Pipelinen gick till slut igenom, men jag rättade lint- och prettierfelen ett i taget utan att riktigt förstå varför de uppstod. Jag vill därför läsa på mer om hur ESLint och Prettier är konfigurerade. Pinia har jag mest sett i genomgångar hittills, så nästa steg är att testa en egen store i en vy.

## Vecka 40 – TypeScript genom stacken och kvalitetssäkring

**Kursmål:** Fullstack 3 och 12, Cloud 5 och 6

### Vad jag förstått

Fullstack 3 och 12: Att skriva egna tester gjorde testpyramiden mycket tydligare. Jag skrev API-tester med Vitest och Supertest. För att kunna testa API:t behövde jag separera och exportera `app` från själva serverstarten. Det gav mig en bättre förståelse för hur man skriver kod som är enkel att testa.

Jag skrev även enhetstester för kantfall i `elevationGain` och komponenttester för `GuideDetail`. För skuld #3 började jag med ett regressionstest som skulle misslyckas. Efter att jag fixat buggen gick testet igenom. Det blev ett bra exempel på varför man testar en bugg innan man åtgärdar den.

Cloud 5 och 6: Jag lade till typecheck i pipelinen och såg till att den failar om inga tester hittas. På så sätt kan inte ett tomt teststeg bli grönt av misstag.

### Var det syns i mitt arbete

**Branches jag jobbat i:** "import-errors", "adding-tests", "ci-typecheck", "testing-document", "debt-3-delete-auth"

Jag rättade importfel efter TypeScript-omvandlingen och lade till tester för `elevationGain` och `GuideDetail`. Jag lade också in typecheck i pipelinen och skrev den första versionen av testdokumentet. Slutligen åtgärdade jag skuld #3 med ett regressionstest för DELETE utan inloggning. Testet failade först och gick igenom efter fixen.

### Kvar att förstå

Jag vill bli säkrare på typer, framför allt hur de används i backend. Jag vill också förstå fler användningsområden för stores och lära mig mer om regressionstester.

## Vecka 41 – NoSQL och containrar

**Kursmål:** Fullstack 1, 10 och 19, Cloud 4 och 7

### Vad jag förstått

Fullstack 1, 10 och 19: Jag har fått en grundläggande förståelse för NoSQL-databaser, vad de används till och vilka för- och nackdelar de har jämfört med SQL.

Cloud 4 och 7: Jag har lärt mig grunderna i Docker, från Dockerfile till docker-compose. Jag förstår också varför docker-compose är smidigt när man vill starta flera containrar samtidigt. Vi gick även igenom problemen med att alla i ett team kör projektet lokalt med olika paketversioner.

### Var det syns i mitt arbete

**Branches jag jobbat i:** "mongo-config"

Jag lade till MongoDB i utvecklingsmiljön och health-checks för båda databaserna i API:t.

### Kvar att förstå

Jag vill få mer praktisk erfarenhet av NoSQL och MongoDB. Med Docker vill jag lära mig mer om hur man minskar storleken på images och bygger dem direkt i en pipeline.

## Vecka 42 – GraphQL-API v1

**Kursmål:** Fullstack 2, 11 och 19, Cloud 3, 4 och 10

### Vad jag förstått

Fullstack 2, 11 och 19: Jag har fått en grundläggande förståelse för GraphQL och när det kan vara användbart. Jag förstår hur REST och GraphQL kan kombineras och hur arkitekturval påverkar datalagring och prestanda.

Cloud 3, 4 och 10: Jag har lärt mig att minska storleken på Docker-images med multi-stage builds och nginx. Jag har även fått en bättre förståelse för hur container-images byggs och paketeras i en pipeline inför driftsättning i molnet.

### Var det syns i mitt arbete

**Branches jag jobbat i:** "graphql-fix"

Jag flyttade GraphQL-installationen till `api`-mappen och skrev den första versionen av dokumentet om API-stil.

### Kvar att förstå

När jag flyttade GraphQL till `api`-mappen insåg jag att jag fortfarande är osäker på när vi bör använda REST respektive GraphQL i vårt API. Det vill jag förstå bättre.

Jag vill även hitta ett sätt att hålla dokumentationen om API-stil uppdaterad när schemat ändras, så att den inte blir inaktuell.
