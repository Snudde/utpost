# Beslutsdokument: AI-granskningen (M11)

**Datum:** 2026-12-16  
**Beslut:** AI-steget får läsa diffen och skriva en kommentar på PR:en. Det får inte stoppa en merge, ändra kod eller ersätta den mänskliga granskaren.

## Bakgrund

Varje PR till `main` godkänns av en annan i teamet och måste ha gröna tester. Pipelinen fångar typfel, kända sårbarheter och för tunga sidor, men inte kod som är giltig och ändå gör fel sak.

## Alternativ

| | Förslag (valt) | Kontroll som kan stoppa en merge (bortvalt) |
|---|---|---|
| Vad steget får göra | Läsa diffen och kommentera. | Samma, men allvarliga punkter stoppar merge. |
| När modellen har fel | Vi svarar varför och går vidare. | En korrekt PR fastnar. Missar den något ser den gröna bocken ut som ett godkännande. |
| När tjänsten eller nyckeln inte fungerar | Kommentaren säger det, och merge går som vanligt. Så blev det i [#91](https://github.com/Snudde/utpost/pull/91). | Ingen kan merga, eller så släpps allt igenom. |
| Vad det kostar oss | Högst runt $0,40 per push och tiden att läsa. | Samma pris, plus väntan och omkörningar när svaret varierar. |

## Motivering

Vi bedömde fyra punkter: två träffar, en miss och en oavgjord ([tabellen](../ai-in-pipeline.md#utvärderingen)). Båda träffarna ledde till en ändring. Missen var att `GET /api/users` saknar tak. Det stämmer, men listan har 12 användare och klienten anropar den aldrig. Hade steget kunnat stoppa en merge hade en sådan punkt stoppat en säkerhetsfix.

Modellen ser bara diffen. När vi byggde formuläret för nya turer låg det allvarligaste felet i en fil som inte var ändrad: urql-klienten skickade ingen token. Sådant syns inte i diffen, och därför betyder "inget att anmärka på" inte att koden är rätt. Diffen kan dessutom innehålla text som försöker styra modellen, och då gör ett steg som bara kommenterar liten skada.

## Vad som hade fått oss att byta

- **Till en kontroll:** högst en av 20 bedömda punkter i rad är fel, och samma diff ger samma svar två gånger. Då provar vi att låta säkerhetspunkter stoppa en merge.
- **Till inget steg alls:** färre än hälften av 20 bedömda punkter är träffar. Då slutar vi läsa dem ändå.

## Konsekvenser

Granskaren läser diffen själv först och kontrollerar det modellen inte ser: övriga filer, databasen och våra beslut. Reglerna står i [`ai-in-pipeline.md`](../ai-in-pipeline.md).
