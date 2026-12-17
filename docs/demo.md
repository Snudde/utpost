# Körschema för redovisningen

Fredag 18/12. 12 minuter presentation, sedan 8 minuter frågor, en till var och en. Vi visar `v1.0` i molnet: https://utpost-staging.blackglacier-52e63275.swedencentral.azurecontainerapps.io

## Före

En person sköter datorn hela tiden.

- [ ] **Appen väckt minst tio minuter före.** Öppna `/api/health` och vänta på `"ok":true`. Ladda om den varannan minut tills vi börjar, annars somnar appen igen.
- [ ] `sha` i svaret är samma commit som `v1.0` (`git rev-list -n 1 v1.0`).
- [ ] En flik var för startsidan, README på GitHub och senaste körningen på `main`.
- [ ] Turlistan öppen med utvecklarverktygen på fliken *Nätverk*.
- [ ] En bild på skrivbordet att ladda upp.
- [ ] Reserven startad på samma dator: `docker compose up --build -d`, http://localhost:3001.

**Ladda inte om sidan efter inloggningen.** Då loggas vi ut. Turen skapas under redovisningen, eftersom det som skapas i förväg försvinner om appen somnar.

## 12 minuter

| Tid | Vad vi visar | Var | Vem | Det vi säger |
|---|---|---|---|---|
| 0:00–1:00 | Utpost, och vad vi tog över | Startsidan | Oskar | Guider från redaktionen och turer från användarna. I september ärvde vi tolv skulder. Tio är betalda, två delvis |
| 1:00–3:30 | **Före och efter:** skuld 8, N+1 i turlistan | Turlistan → *Nätverk* → `graphql` → *Svar*, längst ner: `"databasfragor":4` | Kalle | Samma lista kostade 139 frågor. DataLoader samlar alla id:n och ställer en fråga per tabell |
| 3:30–5:30 | **Arkitekturen** | Skissen i [README](../README.md#arkitektur) | Oskar | Följ ett anrop: webbläsaren, nginx, API:et, Postgres. Sedan Contentful och funktionen, som ligger utanför |
| 5:30–8:00 | En tur och en bild, från klick till funktion | Logga in som `medlem@utpost.se`, *Turer* → *Registrera ny tur* → *Visa turen* → välj bild | Benjamin | Bildarbetet låg i API:et och stoppade alla andra i 696 ms. Nu görs det i en funktion, och längsta väntan är 8 ms |
| 8:00–10:30 | **Ett beslut försvarat:** GraphQL bredvid REST | [`api-stil.md`](decisions/api-stil.md) | Kalle | Alternativet var bara REST. Priset är två vägar att skydda, och vi fick betala det: REST-listan lämnade ut lösenordshashen. Vi byter om det händer igen |
| 10:30–11:30 | Det vi släpper med | [`known-issues.md`](known-issues.md) | Benjamin | Databaserna fylls om när appen har vilat. Det är valt, eftersom allt är testdata. Med riktiga användare hade det varit kritiskt |
| 11:30–12:00 | Vägen ut: en merge blir en deploy | Senaste körningen på `main` | Oskar | Åtta jobb, och deployen är grön först när molnet svarar med rätt commit |

Ligger vi efter vid 8:00 hoppar vi över raden 11:30.

## Reserven om molnet inte svarar

Vänta högst 30 sekunder. Byt sedan till http://localhost:3001, som kör samma kod. Fungerar inte den heller visar vi bilderna, tagna 2026-12-17 mot API:et i molnet.

| Tid | Bild |
|---|---|
| 0:00 | [Startsidan](demo/1-startsidan.png) |
| 1:00 | [Turlistan](demo/2-turlistan.png). Svaret från `/graphql` slutar med `"extensions":{"databasfragor":4}` |
| 3:30 | Skissen i README och [en guide med text från Contentful](demo/3-guide-fran-contentful.png) |
| 5:30 | [Turen med en bild som funktionen har räknat på](demo/4-bild-via-funktionen.png) |
| 11:30 | [Pipelinen på `main`](demo/5-pipelinen.png) |

Lokalt behövs bildfunktionen startad för att uppladdningen ska fungera (se README). Annars visar vi bilden för det momentet.

## Inför frågorna

Var och en får en fråga om något hen inte skrev. Läs därför ett beslut som någon annan skrev, och svara på: vad valde vi, vad valde vi bort, vad kostar det, var syns det, vad hade fått oss att byta, och vad säger dokumentet inte?

## Generalrepet

*Inte ifyllt. Teamet skriver här.*

| Fråga | Svar |
|---|---|
| När, och inför vilka? | |
| Hur lång tid tog det? | |
| Vad visade det? | |
| Vad ändrade vi? | |
