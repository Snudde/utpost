# Beslut: Contentful för redaktionens innehåll

**Datum:** 2026-11-24, uppdaterat 2026-12-17 · **Underlag:** [innehållsmodell, nycklar och publicering](../underlag/cms.md)

**Beslut:** Notiser och guidernas brödtext ligger i Contentful. Titel, region, svårighetsgrad och längd ligger kvar i Postgres, och de två delarna kopplas ihop med guidens `slug`. Bara API:et pratar med Contentful, i [`contentful.js`](../../api/src/cms/contentful.js).

## Bakgrund

- En ändrad guidetext krävde en databasändring eller en deploy.
- Texten var HTML som klienten ritade med `v-html`. Det är en väg in för skadlig kod.
- Redaktören kunde inte se en text innan den blev publik.

## Alternativ vi jämförde

| Alternativ | För | Varför inte |
|---|---|---|
| **Contentful (valt)** | Inget att drifta. Utkast, webhook och redaktörsgränssnitt ingår | |
| Strapi i egen container | Öppen källkod, innehållsmodellen är kod i repot | Ännu en tjänst att drifta, uppdatera och skydda |
| Behålla HTML i Postgres | Inget nytt system | Löser inget av de tre problemen |

## Så fungerar det

Texten kommer som stycken, inte som HTML, och klienten ritar dem utan `v-html`. Publicerat innehåll cachas i 60 sekunder, och webhooken tömmer cachen direkt vid publicering. Utkast kräver rollen editor. Nycklarna finns bara på servern.

## Vad det kostar

- **En extern tjänst till.** Är den nere visar sidan det som hämtades senast, eller ingen text alls. Resten av appen fungerar.
- **Två källor per guide.** Ändras `slug` på bara ett ställe tappar guiden sin text.
- **Innehållsmodellen granskas inte i en PR.** Bara skripten som skapar den finns i repot.
- **Pipelinen testar med påhittade svar,** inte mot riktiga Contentful. Det kontrollerar vi i staging.

## Vad som hade fått oss att byta

- **Gratisnivån tar slut:** Contentful stoppar anrop eller nya poster, eller vi behöver en roll som inte ingår. Då väger driften av Strapi lättare än månadskostnaden.
- **Innehållet måste ligga hos oss,** till exempel för att en kund kräver det i ett avtal.

Ett byte rör `contentful.js`, webhooken och skripten. Schemat och klienten känner bara till `Paragraph` och `Notice`.
