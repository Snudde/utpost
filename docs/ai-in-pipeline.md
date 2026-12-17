# AI i flödet

*Skrivs i M11. Här står vad ni har kopplat in, hur ofta det har rätt och vilka regler ni har för det. Underlaget är era egna PR:ar, inte labbens. Ni ska kunna säga när ni litar på kommentaren och när ni inte gör det – med exempel.*

## Vad vi kopplade in

Workflowen [`ai-review.yml`](../.github/workflows/ai-review.yml) kör jobbet **AI-granskning (förslag)** när en PR mot `main` öppnas och vid varje ny push till den. Modellen (`claude-opus-5-5`) får diffen under `client/src` och `api/src`, utan de genererade typerna i `client/src/gql`, och svarar med högst åtta punkter som postas som en kommentar. Jobbet får läsa koden och kommentera, inget annat: det kan inte pusha, godkänna eller merga, det blir inte rött av det modellen svarar, och det är inte ett krav i branch protection.

Den ser inte resten av repot, databasen eller besluten i `docs/`. En diff över 1 500 rader granskas inte, och PR:ar från forkar hoppas över.

**Kostnad:** *fylls i ur raden `Tokens:` i första granskningens logg.* Priset är $4 per miljon tokens in och $20 per miljon ut, tänkandet inräknat ([prislistan](https://platform.claude.com/docs/en/about-claude/pricing), läst 2026-12-16). Taken i skripten (60 000 tecken diff, 16 000 tokens svar) gör att en granskning kan kosta högst runt $0,40. Varje push till en öppen PR är en ny granskning.

## Vad vi skickar, och till vem

**Vad:** de ändrade raderna under `client/src` och `api/src` med några rader runt omkring, plus vår systemprompt i [`scripts/ai-review.mjs`](../scripts/ai-review.mjs). Inte PR:ens titel eller text, inte `.env`, inte databasen. Repot är publikt, så koden är redan läsbar för alla. Men en hemlighet som råkar hamna i en fil under mapparna följer med i diffen.

**Till vem:** Anthropic, via deras API. Avböjer modellens säkerhetsfilter går samma diff till en annan av deras modeller.

| Fråga | Svar | Källa, läst 2026-12-16 |
|---|---|---|
| Sparas det? | Ja. Det vi skickar och det modellen svarar raderas automatiskt inom 30 dagar. | [How long do you store my organization's data?](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data) (uppdaterad 2026-07-01) |
| Kan det sparas längre? | Ja. Flaggas innehållet som brott mot användningsreglerna sparas det i upp till 2 år, och klassificeringen i upp till 7 år. Även lagkrav kan förlänga tiden. | Samma sida |
| Tränas modeller på det? | Nej, inte som standard för API:et. Undantaget är om man själv lämnar feedback eller väljer att dela data. Vårt steg gör inget av det. | [Is my data used for model training?](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training) (uppdaterad 2026-08-18) |

Nyckeln hör till kursens konto, inte vårt. Vilka inställningar kontot har för datadelning kan vi inte se. Svaren gäller standardvillkoren.

## Utvärderingen

*Minst tre punkter ur AI-kommentarer på era egna PR:ar. Minst en där granskningen hade fel eller inte kunde veta.*

| PR | Punkten i några ord | Träff / miss / oavgjord | Varför | Vad vi gjorde |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |

## Våra regler

*Tre till fem rader. När läser ni kommentaren, vem svarar på den, vad händer när ni inte håller med, och vad får modellen aldrig avgöra?*

## Den genererade komponenten

*En Vue-komponent i ert Utpost som en språkmodell skrev först och ni sedan gjorde till er egen.*

| | |
|---|---|
| Prompten | |
| Commiten med den genererade koden, orörd | |
| PR:en med anpassningarna | |
| Det vi ändrade, och varför (tre saker räcker) | |
| Det modellen gissade som inte stämde med vårt repo | |
