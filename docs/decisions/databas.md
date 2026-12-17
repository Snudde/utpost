# Beslut: Postgres och MongoDB

**Datum:** 2026-10-08, uppdaterat 2026-12-17 · **Skrivet av:** Oskar, Benjamin, Kalle · **Underlag:** [mätningar, dokumentmodell och migreringsplan](../underlag/databas.md)

**Beslut:** Postgres äger användare, guider, turer och uppgifter om bilder. MongoDB har en kopia av turerna med mätpunkterna inbäddade, ett dokument per tur.

## Beslutet blev inte som vi skrev det

I oktober bestämde vi att turerna skulle **flytta** till MongoDB, för att bli av med 201 databasfrågor i turlistan (skuld 8). Så blev det inte. DataLoader löste problemet mot Postgres: 139 frågor i GraphQL blev 4 ([#66](https://github.com/Snudde/utpost/pull/66)). Då fanns inget skäl kvar att flytta turlistan.

| Data | Skrivs till | Läses ur |
|---|---|---|
| Användare, guider, bilduppgifter | Postgres | Postgres |
| Turer | Postgres | Postgres |
| Mätpunkter | Postgres (`tour_logs`). Kopieras till MongoDB av [`migrate-logs.js`](../../api/src/db/migrate-logs.js) | REST (turens sida): Postgres. GraphQL (`Tour.logs`): MongoDB |

Ingen vy i klienten frågar efter `Tour.logs`. I dag används MongoDB alltså bara av den som frågar API:et direkt, och av testerna.

## Alternativ vi jämförde

| Alternativ | För | Emot |
|---|---|---|
| Bara Postgres | En databas att drifta. Räcker för våra mängder: 200 turer med i snitt 29 punkter | En tur med sina punkter blir många rader |
| **Båda (valt)** | Turen läses som ett dokument, det största är 3,4 kB | Två databaser i compose, pipelinen och molnet |

## Vad det kostar

- Två anslutningar, två containrar och ett migreringssteg att hålla igång.
- En tur som skapas i appen hamnar bara i Postgres. Den finns inte i MongoDB förrän migreringen körs igen.

Med det vi vet nu hade vi väntat med MongoDB tills DataLoader var mätt.

## Vad som hade fått oss att byta

- **Till bara Postgres:** vi ska betala för en hanterad MongoDB i produktion, och turens sida läser fortfarande ur `tour_logs`. Då tar vi bort MongoDB och låter `Tour.logs` läsa samma tabell.
- **Till MongoDB för mätpunkterna på riktigt:** klockor skickar en punkt i sekunden. En tur på tre timmar blir då 10 800 punkter i stället för 29, och ska sparas och läsas i ett stycke.
