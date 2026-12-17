# Teknisk motivering: Spärren före deploy

**Kontroll:** `needs` i jobben `Image` och `Deploy` i [` .github/workflows/ci.yml`](../.github/workflows/ci.yml)  
**Kursmål:** Cloud 12 och Cloud 13  
**Skriven av:** Kalle Salomonsson

---

## Beslut

En image byggs bara om `build` går igenom. Staging uppdateras bara om både `Image` och `Integration` är gröna.

Säkerhet och Prestanda ingår medvetet **inte** i `needs`. En röd ZAP-, Trivy- eller Lighthouse-körning ska alltså inte stoppa en deploy till staging.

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

Spärren hindrar kod som inte går att bygga eller testa från att rullas ut. Om `build` blir röd hoppas `Image` över. Då hoppas även `Deploy` över eftersom det är beroende av `Image`.

I PR:en _m9: cms merge from lab_ föll fem enhetstester i `HomeView` och `GuideDetail`. `build` blev röd och `Image` skippades. Ingen image byggdes alltså av den koden.

**Röd körning:** [Actions-körning 44749228700](https://github.com/Snudde/utpost/actions/runs/44749228700)

### Det spärren släpper igenom

**Säkerhet och prestanda.** Spärren kontrollerar inte dessa jobb. I [körning 46731676104](https://github.com/Snudde/utpost/actions/runs/46731676104) var `Säkerhet` röd på grund av en ny CVE i ett Alpine-paket. Vi fixade det senare i commit [`4bfdeee`](https://github.com/Snudde/utpost/commit/4bfdeee), men `Image` byggdes ändå. Hade det varit en push till main hade imagen gått vidare till staging.

**API-testerna före imagen.** `Image` väntar bara på `build`, inte på `Integration`. I [körning 45419269064](https://github.com/Snudde/utpost/actions/runs/45419269064) byggdes därför imagen trots att `Integration` var röd.

På main innebär det att `:latest` i GHCR kan peka på en commit med röda API-tester, även om `Deploy` aldrig rullar ut den.

---

## Alternativet vi valde bort

Ett alternativ hade varit att lägga alla kontroller i `needs`. Då skulle inget rullas ut om något av jobben blev rött.

```yaml
deploy:
  needs: [image, integration, security, performance]
```

Det hade varit enkelt att genomföra eftersom Säkerhet och Prestanda redan körs i samma workflow. Vi valde ändå bort det eftersom de jobben kan bli röda utan att vår kod har ändrats.

En ny CVE som publiceras över natten eller ett svajigt Lighthouse-värde på en delad runner skulle då kunna stoppa staging helt i onödan.

Staging är en testmiljö och inte till för riktiga användare. Vi valde därför att acceptera risken att en sårbarhet kan finnas där under en kortare period, i stället för att låta osäkra mätvärden blockera alla deployer.

---

## Priset

- **Väntetid:** Jobben körs i en kedja. `build` (ca 1 min) → `Image` (ca 1,5 min) → `Deploy` (ca 1,5 min). `Deploy` väntar dessutom på `Integration`. Det innebär ungefär 4 minuter från merge till staging, i stället för att allt körs parallellt.

- **Underhåll:** Samma lista finns på två ställen: `needs` i `ci.yml` och rulesetets required checks (`build`, `Integration`, `Kvalitet`). Det finns ingen automatisk kontroll som ser till att de stämmer överens. Den som lägger till en ny kontroll måste alltså komma ihåg att uppdatera båda.

- **Risken vi accepterar:** En röd säkerhets- eller prestandakörning kan finnas samtidigt som staging kör samma commit. Någon måste själv kontrollera den röda körningen. Pipelinen fångar inte upp det åt oss.

---

## Vad som hade fått mig att byta

- Om pipelinen börjar deploya till **produktion**, eller om staging får **riktiga användare**, skulle jag lägga till `security` i `needs` för den deployen.

- Jag skulle också överväga att ändra beslutet om Säkerhet varit grön **utan falsklarm i några veckor**, så att vi vet att den går att lita på. Detsamma gäller om en sårbarhet som ZAP eller Trivy redan flaggat faktiskt **når staging**.

- `Image` borde också få `needs: [build, integration]` om vi börjar använda `:latest` till något annat än staging.

---

## Dokumentationen jag läste

|           |                                                                                                                                                                                                                                                                                                                                                                                                       |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sidan** | [Using jobs in a workflow – Defining prerequisite jobs](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/using-jobs-in-a-workflow#defining-prerequisite-jobs) och avsnittet [Status check functions](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/evaluate-expressions-in-workflows-and-actions#status-check-functions) |
| **Läst**  | 2026-12-11                                                                                                                                                                                                                                                                                                                                                                                            |

**Det som avgjorde:** Ett jobb som misslyckas eller hoppas över gör att även jobben som är beroende av det hoppas över. Det gäller genom hela kedjan. Därför räcker `needs: [image, integration]`: en röd `build` stoppar `Deploy` via `Image`.

Dokumentationen om statusfunktioner förklarar också att `success()` läggs till automatiskt i ett `if:` som saknar en statusfunktion. Det innebär att vårt `if: github.event_name == 'push' && ...` på `Deploy` inte kringgår spärren. Om vi i stället hade använt `always()` hade den gjort det
