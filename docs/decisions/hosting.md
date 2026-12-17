# Beslut: Azure Container Apps

**Datum:** 2026-11-06, uppdaterat 2026-12-17 · **Skrivet av:** Kalle Salomonsson · **Underlag:** [kostnader, alternativ, produktion och inlåsning](../underlag/hosting.md)

**Beslut:** Staging kör i Azure Container Apps (Sweden Central) som en app med fyra containrar: klient, API, Postgres och MongoDB. Den skalar till noll och fyller tomma databaser med testdata vid varje kallstart.

## Bakgrund

Appen gick bara att köra på våra egna datorer. Vi behövde en publik adress, deploy vid varje merge och hemligheter utanför koden.

## Alternativ vi jämförde

| Alternativ | Ungefärlig kostnad för staging | Varför inte |
|---|---|---|
| **Container Apps (valt)** | 0 kr upp till 28 timmar aktiv tid i månaden | |
| Google Cloud Run | Ungefär samma | Nästan likvärdigt, men kursens prenumeration ligger i Azure |
| Azure App Service | 130 kr/mån, även utan besökare | Skalar inte till noll |
| AWS Fargate | 200 kr/mån för lastbalanseraren | Mest att sätta upp, skalar inte till noll av sig själv |
| En egen VM | 100–300 kr/mån | Vi hade ägt uppdateringar, brandvägg och certifikat |

## Vad det kostar

- **Kallstart:** första anropet efter en paus tar upp till en minut.
- **Data försvinner:** databaserna har ingen volym, så turer och konton som skapas är borta efter nästa kallstart. Det är medvetet, eftersom innehållet är testdata.
- **Åtkomst:** bara Benjamin och Kalle når resursgruppen. Pipelinen klarar sig utan dem, med en egen identitet (OIDC).

I produktion behåller vi images och pipeline, men byter databaserna mot hanterade och stänger av `SEED_ON_START`. Ett byte av leverantör rör `infra/azure/` och deployjobben, men inte koden i API:et och klienten.

## Vad som hade fått oss att byta

- **Till hanterade databaser:** den första riktiga användaren skapar ett konto. Då får ingen data försvinna vid en kallstart.
- **Till minst en instans igång, eller App Service:** någon utanför teamet ska använda appen utan att vi har väckt den, eller appen är igång mer än 28 timmar i månaden och kvoten är slut.
