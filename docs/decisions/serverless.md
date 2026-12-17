# Beslut: bildarbetet i Azure Functions

**Datum:** 2026-11-10, uppdaterat 2026-12-17 · **Underlag:** [alla mätningar, inlåsning och alternativ](../underlag/serverless.md)

**Beslut:** Bildarbetet vid uppladdning körs i funktionen `process-image` på Azure Functions (Flex Consumption), inte i API:et. API:et anropar den med HTTP och väntar på svaret.

## Bakgrund

Node har en tråd. När API:et räknade på bilder fick alla andra anrop vänta (skuld 6). Storleken kontrollerades inte heller, så ett stort värde kunde fälla servern (skuld 4).

| 10 samtidiga uppladdningar, lokalt | Före | Efter |
|---|---|---|
| Längsta svar från `/api/health` | 696 ms | 8 ms |
| Uppladdningen, median | 846 ms | 1 432 ms |

Uppladdningen blev alltså långsammare, men den stoppar inte längre någon annan. I Azure tar ett anrop cirka 0,2 s på en varm instans och cirka 1 s vid kallstart.

## Alternativ vi jämförde

| Alternativ | Varför inte |
|---|---|
| Låta arbetet ligga kvar i API:et | Det var problemet |
| En egen container med kö | Ännu en container i samma gratiskvot, och en kö att drifta |
| Serverless Framework | Version 4 stöder bara AWS, och tillägget för Azure är arkiverat |

## Vad det kostar

- **En tjänst till** att deploya, med egen nyckel. Svarar den inte inom 30 s får användaren ett fel (502) och inget sparas.
- **Inlåsning:** `process-image.js` och `host.json` är skrivna för Azure. Själva bildkoden, [`image.js`](../../functions/src/image.js), är vanlig JavaScript och går att flytta.
- **Bara måtten skickas.** Bildfilen lämnar aldrig webbläsaren, och funktionen räknar på en bild med samma storlek. Att lagra riktiga bilder är nästa steg.

## Vad som hade fått oss att byta

- **Till en kö:** vi börjar ta emot riktiga bildfiler, och en uppladdning når gränsen på 30 s. Då ska användaren få svar direkt och bilden bli klar i bakgrunden.
- **Till instanser som alltid är igång:** första bilden efter en paus måste vara klar inom 200 ms. Det är en inställning i Azure med fast kostnad, ingen kodändring.
