# Prestanda (M10)

Mätningar och optimeringar för Utpost mot produktionsbygget bakom nginx (`docker compose up -d --build --wait`), mätt med `npm run perf` (Lighthouse i mobilläge på långsamt 4G: 1,6 Mbit/s, 150 ms RTT, 4× nedbantad CPU).

## Före

Före-värdet sparades i [`perf-fore.json`](../perf-fore.json) innan några optimeringar gjordes:

| Sida | LCP | CLS | JavaScript | Bilder | Totalt |
|---|---|---|---|---|---|
| Startsidan (`/`) | 2,5 s | 0 | 145 kB | 0 kB | 165 kB |
| En guide | 2,3 s | 0 | 143 kB | 0 kB | 156 kB |
| En tur (`/turer/1`) | 2,2 s | 0 | 135 kB | 0 kB | 152 kB |

* **LCP-element på startsidan:** `<h1>Hitta din nästa tur</h1>` i [`HomeView.vue`](../client/src/views/HomeView.vue) (appen har inga bilder i mätningen, `0 kB`).

---

## Budgeten

Budgeten ligger i [`lighthouserc.json`](../lighthouserc.json) och körs i CI-jobbet **Prestanda** på varje pull request (`npm run perf -- --runs 3` följt av `lhci assert`).

* **Röd körning där budgeten sa nej:** [Actions-körning för PR #86 (budgeten stoppar innan optimering)](https://github.com/Snudde/utpost/actions/runs/46447621868/job/141949150192?pr=86)
* **Valda gränser (efter optimeringarna):**
  * `total-byte-weight`: **`85000` byte (~83 kB), `error`** – tyngsta sidan efter optimering ligger på `74 210` byte (`72 kB`), så gränsen ger ~10 kB marginal men stoppar direkt om komprimeringen försvinner eller stora beroenden läggs till.
  * `resource-summary:script:size`: **`65000` byte (~63 kB), `error`** – tyngsta sidan ligger på `56 131` byte (`55 kB`) JS; samma resonemang som totalvikten.
  * `cumulative-layout-shift`: **`0.1`, `error`** – alla sidor ligger stabilt på `0`.
  * `largest-contentful-paint`: **`2500` ms, `warn`** – alla sidor ligger på `1,8–2,1 s`, men tider varierar mellan CI-runners och får därför bara varna i stället för att blockera merge.

---

## Optimeringarna

Alla tre ändringar kördes i ordning med verifiering i CI på [PR #86](https://github.com/Snudde/utpost/pull/86):

| # | Ändring | Vad vi flyttade | Före → Efter | Körning |
|---|---|---|---|---|
| 1 | **Gzip i nginx** ([`client/nginx.conf.template`](../client/nginx.conf.template)) | Överföringsstorlek (JS & totalvikt över nätet) | `145 kB` → `~55 kB` JS, `165 kB` → `~72 kB` totalt | [Körning efter fix 1](https://github.com/Snudde/utpost/actions/runs/46451820589/job/141964096860?pr=86) |
| 2 | **Lazy-load av `GuidesView`** ([`client/src/router/index.js`](../client/src/router/index.js)) | Uppdelning av routerns JS-bundle per vy | Mindre chunk på `/` (marginell skillnad i kB efter gzip) | [Körning efter fix 2](https://github.com/Snudde/utpost/actions/runs/46454721967/job/141974442943) |
| 3 | **Rita `<h1>` direkt i `HomeView`** ([`client/src/views/HomeView.vue`](../client/src/views/HomeView.vue)) | LCP på startsidan (visa hero innan GraphQL-svar) | `2,5 s` → `2,0 s` LCP på startsidan | [Körning efter fix 3](https://github.com/Snudde/utpost/actions/runs/46459705918/job/141992252174) |

### Svar på analysfrågorna

1. **Vilken siffra i före-tabellen fick er att välja just de tre, och vad valde ni bort?**  
   JavaScript-vikten (`145 kB`) och totalvikten (`165 kB`) på startsidan pekade på att filerna skickades okomprimerade från nginx och som en stor bundle, samt att LCP (`2,5 s`) på startsidan väntade på API-svar. Vi valde bort bildoptimering eftersom appen i nuläget har `0 kB` bilder på de mätta sidorna.
2. **Vilken av era tre flyttade mest, och på vilken sida?**  
   **Gzip i nginx** flyttade klart mest – på samtliga tre sidor sjönk JavaScript-vikten med ca **61–62 %** (t.ex. `145 kB → 55 kB` på startsidan) och totalvikten med ca **56–59 %** (`165 kB → 72 kB`). De andra två optimeringarna gav betydligt mindre utslag i siffrorna.
3. **Vad är LCP-elementet på startsidan, och vad måste ha hänt innan det kan ritas?**  
   LCP-elementet är `<h1>Hitta din nästa tur</h1>` i `HomeView.vue`. Före fix 3 måste browsern hämta `index.html`, ladda och köra JS-bundlen, skicka `POST /graphql` och vänta på svaret innan `<h1>` ritades. Efter fix 3 räcker det att JS-bundlen laddats och körts.

---

## Efter

Medianvärden från `npm run perf -- --runs 3` efter alla tre optimeringarna (procent mot `perf-fore.json`):

| Sida | LCP | CLS | JavaScript | Bilder | Totalt |
|---|---|---|---|---|---|
| Startsidan (`/`) | 2,0 s (−20 %) | 0 | 55 kB (−62 %) | 0 kB | 72 kB (−56 %) |
| En guide (`/guider/gamla-klippstigen-40`) | 2,1 s (−9 %) | 0 | 54 kB (−62 %) | 0 kB | 64 kB (−59 %) |
| En tur (`/turer/1`) | 1,8 s (−18 %) | 0 | 52 kB (−61 %) | 0 kB | 63 kB (−59 %) |

---

## Det vi lät vara

* **`HomeView` hämtar fortfarande alla 40 guider i `HOME_QUERY`:** Trots att startsidan också har `popularGuides(limit: 6)` låter vi listan med alla guider ligga kvar eftersom GraphQL-svaret är litet och både svarstid och totalvikt redan ligger långt under budgeten.
* **Kvarvarande ~55 kB JavaScript:** Består främst av Vue-kärnan, Vue Router, Pinia och `urql`. Att byta ut ramverket eller GraphQL-klienten hade gett minimal vinst i förhållande till arbetet.
