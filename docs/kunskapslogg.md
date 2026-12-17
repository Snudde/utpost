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
