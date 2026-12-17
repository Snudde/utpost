# Teknisk motivering: Spärren före deploy

**Kontroll:** `needs` i jobben `Image` och `Deploy` i [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
**Kursmål:** Cloud 12 och Cloud 13
**Skriven av:** Kalle Salomonsson

---

## Beslut

En image byggs bara om `build` är grön, och staging uppdateras bara om både `image` och `Integration` är gröna.

Säkerhet och Prestanda står medvetet **inte** i `needs`: en röd ZAP-, Trivy- eller Lighthouse-körning får inte stoppa en deploy till staging.

```yaml
image:
  needs: [build]

deploy:
  needs: [image, integration]
  if: github.event_name == 'push' && github.ref == 'refs/heads/main'
```

---

## Vad den stoppar och vad den släpper igenom

### Det spärren stoppar

Spärren stoppar att kod som inte går att bygga eller testa blir en image och rullas ut. När `build` är röd hoppas `Image` över, och därmed också `Deploy`, eftersom ett hoppat jobb drar med sig alla jobb som behöver det.

I PR:en *m9: cms merge from lab* föll fem enhetstester i `HomeView` och `GuideDetail`. `build` blev röd och `Image` skippades, så ingen image byggdes av den koden.

**Röd körning:** [Actions-körning 44749228700](https://github.com/Snudde/utpost/actions/runs/44749228700)

### Det spärren släpper igenom

**Säkerhet och prestanda.** Spärren ser inte säkerhet eller prestanda. I [körning 46731676104](https://github.com/Snudde/utpost/actions/runs/46731676104) var `Säkerhet` röd, en ny CVE i ett Alpine-paket som vi sedan fixade i commit [`4bfdeee`](https://github.com/Snudde/utpost/commit/4bfdeee), men `Image` byggdes ändå. Hade det varit en push till main hade den imagen gått ut till staging.

**API-testerna före imagen.** Den ser inte heller API-testerna innan imagen byggs. `Image` behöver bara `build`, så i [körning 45419269064](https://github.com/Snudde/utpost/actions/runs/45419269064) byggdes imagen trots att `Integration` var röd. På main betyder det att `:latest` i GHCR kan peka på en commit med röda API-tester, även om `Deploy` aldrig rullar ut den.

---

## Alternativet vi valde bort

Att lägga alla kontroller i `needs`, så att inget rullas ut om något är rött:

```yaml
deploy:
  needs: [image, integration, security, performance]
```

Det hade varit lätt att välja: Säkerhet och Prestanda kör redan i samma workflow. Vi valde bort det eftersom de jobben kan bli röda utan att vår kod har ändrats. En CVE som publiceras över natten eller ett Lighthouse-värde som svajar på en delad runner skulle då stoppa staging för en ändring som inte har med saken att göra.

Staging är där vi testar, inte där användare finns, så vi tog hellre risken att en sårbarhet syns på staging i några timmar.

---

## Priset

- **Väntetid:** kedjan är seriell. `build` (~1 min) → `Image` (~1,5 min) → `Deploy` (~1,5 min), och `Deploy` väntar dessutom på `Integration`. Det blir ungefär 4 minuter från merge till staging i stället för att allt körs parallellt.
- **Underhåll:** samma lista finns på två ställen, i `needs` i `ci.yml` och i rulesetets required checks (`build`, `Integration`, `Kvalitet`). Ingenting kontrollerar att de stämmer överens, så den som lägger till en kontroll måste komma ihåg båda.
- **Risken vi accepterar:** en röd säkerhets- eller prestandakörning kan finnas samtidigt som staging kör samma commit. Någon måste läsa den röda körningen; pipelinen gör det inte åt oss.

---

## Vad som hade fått mig att byta

- Om pipelinen börjar deploya till **produktion**, eller om staging får **riktiga användare**, skulle jag lägga till `security` i `needs` för den deployen.
- Jag skulle också byta om Säkerhet har varit grön **utan falsklarm i några veckor** så att den går att lita på, eller om en sårbarhet som ZAP eller Trivy redan hade flaggat faktiskt **når staging**.
- `Image` borde dessutom få `needs: [build, integration]` om vi börjar använda `:latest` till något annat än staging.

---

## Dokumentationen jag läste

| | |
|---|---|
| **Sidan** | [Using jobs in a workflow – Defining prerequisite jobs](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/using-jobs-in-a-workflow#defining-prerequisite-jobs), och avsnittet [Status check functions](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/evaluate-expressions-in-workflows-and-actions#status-check-functions) |
| **Läst** | 2026-12-11 |

**Det som avgjorde:** att ett jobb som misslyckas eller hoppas över gör att alla jobb som behöver det också hoppas över, längs hela kedjan. Därför räcker `needs: [image, integration]`: en röd `build` stoppar `Deploy` via `Image`.

Sidan om status-funktioner säger att `success()` läggs till automatiskt i ett `if:` som saknar status-funktion. Det är därför vårt `if: github.event_name == 'push' && ...` på `Deploy` inte öppnar spärren. Hade vi skrivit `always()` där hade den försvunnit.

**Det den inte svarade på:** hur ett jobb som hoppats över rapporteras till rulesetets required checks, alltså om ett skippat `Image` räknas som grönt eller som saknat när en PR ska mergas.

---

## Underskrift

Kalle Salomonsson, 2026-12-11

*Jag har skrivit det här själv och kan försvara det muntligt.*
