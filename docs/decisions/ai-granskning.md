# Beslutsdokument: AI-granskningen i pipelinen (M11)

*Ett av teamets beslutsdokument. Skrivs i M11.*

**Datum:** 2026-12-16  
**Beslut:** AI-steget får läsa diffen och skriva en kommentar på PR:en. Det får inte stoppa en merge, ändra kod eller ersätta den mänskliga granskaren.

## Bakgrund

Varje PR till `main` måste godkännas av en annan i teamet, och Kvalitet, build och Integration måste vara gröna. Pipelinen fångar redan lint, typfel, röda tester, kända sårbarheter (npm audit, Trivy, ZAP) och sidor över prestandabudgeten, men inte kod som är giltig och ändå gör fel sak.

## Alternativ

| | Förslag i en kommentar (valt) | Kontroll som kan stoppa en merge (bortvalt) |
|---|---|---|
| Vad steget får göra | Läsa koden och kommentera. Inte pusha, godkänna eller merga. | Samma, men jobbet blir rött av allvarliga punkter och är ett krav i branch protection. |
| Vad som händer när modellen har fel | Vi svarar varför och går vidare. Det kostar någon minut. | En korrekt PR fastnar tills någon kringgår kontrollen, och vi lär oss att kringgå den. En miss ger en grön bock som ser ut som ett godkännande. |
| Vad som händer när tjänsten ligger nere eller nyckeln tar slut | Kommentaren säger att granskningen hoppades över. Merge går som vanligt. | Ingen kan merga, eller så släpps allt igenom, och då är det ingen kontroll. |
| Vad det kostar oss | Högst runt $0,40 per push och tiden att läsa kommentaren. Ingen väntar på den. | Samma pris, plus väntan på varje PR och omkörningar när svaret skiljer sig mellan två körningar. |

## Motivering

**ATT FYLLA I efter utvärderingen:** *hur många av de bedömda punkterna var träff, miss och oavgjord, och det tydligaste fallet där granskningen hade fel.*

Modellen ser bara diffen. När vi byggde formuläret för nya turer låg det allvarligaste felet i en fil som inte var ändrad: urql-klienten skickade ingen token. En sådan miss går inte att upptäcka ur diffen, och därför kan ett grönt svar inte betyda att koden är rätt. Dessutom är diffen text som någon annan har skrivit och som kan försöka styra modellen. Ett steg som bara kan kommentera gör begränsad skada även då.

## Vad som hade fått oss att byta

- Minst 20 bedömda punkter i rad där högst en var fel, och samma svar när samma diff körs två gånger. Då hade vi provat att låta säkerhetspunkter stoppa en merge.
- Åt andra hållet: är färre än hälften av punkterna träffar efter 20 bedömda stänger vi av steget, eftersom vi då slutar läsa det.

## Konsekvenser

Den som öppnade PR:en svarar på kommentaren, och den som godkänner läser diffen själv först. Granskaren måste fortfarande kontrollera det modellen inte ser: filer utanför diffen, databasen och våra beslut i `docs/`. Reglerna står i [`docs/ai-in-pipeline.md`](../ai-in-pipeline.md).
