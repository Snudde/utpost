# Teknisk motivering: Performance

## Beslut
Kontrollen `performance` i CI får stoppa en pull request om någon av de tre mätta sidorna överskrider budgeten i `lighthouserc.json` (totalvikt över 85 000 byte, JavaScript över 65 000 byte eller CLS över 0,1), medan LCP över 2 500 ms bara ger en varning.

## Vad den stoppar och vad den släpper igenom
Kontrollen startar produktionsbygget via `docker compose`, mäter startsidan (`/`), en guide (`/guider/<slug>`) och en tur (`/turer/1`) med Lighthouse (3 körningar per sida) och stoppar merge via `lhci assert` om överföringsvikten eller layout-hoppen (CLS) spräcker budgeten. Ett verkligt exempel från vårt repo var i PR #86 innan vi aktiverade gzip i `client/nginx.conf.template`: då vägde startsidan ca 165 kB totalt och 145 kB JavaScript (och de andra sidorna 152–156 kB totalt), vilket fick kontrollen att bli röd och stoppa PR:en tills komprimering och optimeringar var på plats.

Röd körning: [Actions-körning för PR #86 (budgeten stoppar innan optimering)](https://github.com/Snudde/utpost/actions/runs/46447621868/job/141949150192?pr=86)

Kontrollen ser bara den initiala sidladdningen på tre publika sidor med seedad testdata (där bildvikten är `0 kB`). Den fångar alltså inte prestandaproblem på inloggade vyer, tunga användaruppladdade bilder i produktion eller långsamma interaktioner efter att sidan laddats (t.ex. klick, sökning eller formulär). Eftersom `largest-contentful-paint` bara är satt till `warn` släpper den dessutom igenom en långsammare LCP så länge filstorlekarna håller sig under gränsen.

## Alternativet vi valde bort
Performance kontrollen var ett krav att det ska vara del av projektet alltså var det ingen som argumenterade för att inte ha kontrollen. Det som diskuterades var hur stor budget som geddes till kontrollen tyngsta sidan efter optimering ligger på `74 210` byte (`72 kB`), så gränsen ger ~10 kB marginal(budget är `85 000` byte) men stoppar direkt om komprimeringen försvinner eller stora beroenden läggs till. gellande scripts så var den tyngsta sidan runt `56 131` byte (`55 kB`) JS; där gäller samma resonemang med att ha `10 000` byte marginal gällande i totalvikt. Ungifär 13% marginal på den tyngsta sidan var gjord efter diskussion över hur stor marginal den skulle ha, alternativet att den ska vara större och mindre var gjorda, med att man ska förhindra att den sidan växer mer så kan man sätta en liten marginal och istället optimera eller bryta upp datan i flera sidor. Argumentet för större marginal var gjord för att ta oss fokusera mer på appen med taken att det kommer vara en liten sida och vi ska inte lägga för mycket fokus på prestanda, en kompromiss på `10 000` byte blev gjord. 

## Priset
* **Väntetid:** Jobbet bygger Docker-imagerna (`docker compose up -d --build --wait`), väntar på att API:et seedar databasen och kör sedan Lighthouse 3 gånger per sida (9 mätningar totalt i headless Chrome), vilket tar märkbart längre tid än t.ex. lint och enhetstester.
* **Falsklarm:** Laddtider som LCP svajar på delade CI-runners. Vi minskar risken för falsklarm genom att köra `--runs 3` (median) och bara sätta `error` på stabila värden (byte-storlek och CLS) medan LCP är `warn`, men jobb kan ändå fallera tillfälligt om containrarna eller seedningen tajmar ut.
* **Underhåll:** Gränserna i `lighthouserc.json` måste justeras medvetet när appen växer med nya beroenden eller bilder på de mätta sidorna, och `scripts/perf.mjs` måste hållas synkat om rutter (`/`, `/guider/...`, `/turer/1`) eller GraphQL-frågan `popularGuides` ändras.
* **Pengar:** Ingen extra verktygs- eller licenskostnad (Lighthouse CI och Chrome är gratis på runnern), men jobbet förbrukar mer GitHub Actions-minuter än lättare kontroller och lagrar `lighthouse-rapporter` som artifact i 7 dagar.

## Vad som hade fått mig att byta
Hur stor marginal är skulle vara ganksa lätt att övertyga mig att tilldela större marginal om det visar sig att vi behöver arbeta på en större sida där vi inte lyckas få den inom budgeten så får vi optimisera så gott vi kan sen får budget öka. Alternativt så skulle man kunna övertyga mig att vi behöver vara strängare så vi optimiserar mer.

## Dokumentationen jag läste
Sidan: [länk till den officiella dokumentationssidan](https://github.com/GoogleChrome/lighthouse-ci/blob/main/docs/getting-started.md)
Läst: 2026-12-11

Det som avgjorde: Hur `assertions` skiljer på `error` (stoppar CI) och `warn` (bara varning), samt `maxNumericValue` för att sätta exakta gränser per mätvärde. Det gjorde att vi satte `error` på stabila värden (filstorlekar och CLS) och `warn` på LCP som lätt svajar i CI.

Det den inte svarade på: Vilka exakta budgetgränser som är rimliga för vår egen app. Dokumentationen visar bara syntaxen och generella presets, så gränserna i `lighthouserc.json` (`85 000` byte totalt och `65 000` byte JS) fick vi själva räkna fram utifrån våra mätningar med ~10 kB marginal.

## Underskrift
Oskar Svedlund, 2026-12-11

Jag har skrivit det här själv och kan försvara det muntligt.