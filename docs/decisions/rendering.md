# Beslut: rendering i webbläsaren

**Datum:** 2026-12-01, uppdaterat 2026-12-17 · **Underlag:** [hela jämförelsen](../underlag/rendering.md) och [mätningarna](../performance.md)

**Beslut:** Hela Utpost ritas i webbläsaren (CSR), även guidesidorna. Vi bygger inte färdiga HTML-filer (SSG) och ritar inte på servern (SSR).

## Bakgrund

nginx svarar med samma tomma `index.html` på alla adresser. Innehållet kommer först när JavaScript har laddats och hämtat data från `/graphql`. Guiderna är publika och ser likadana ut för alla, så de hade gått att rita i förväg. Frågan var om det är värt det.

## Alternativ vi jämförde

| Alternativ | För | Emot |
|---|---|---|
| **CSR (valt)** | Redan på plats, inget nytt att drifta. Startsidans största element (LCP) ritas efter cirka 2,0 s i mobilläge | Sökmotorer får en tom sida med titeln "Vite App". En guide som inte finns svarar `200`, inte `404` |
| SSG | Färdig HTML, bäst för sökmotorer | Varje publicering i Contentful måste starta ett nytt bygge |
| SSR | Riktig titel och `404` utan nytt bygge | En servercontainer till, i samma gratiskvot som resten ([`hosting.md`](hosting.md)) |

**Avgörande:** gzip, uppdelade vyer och en rubrik som ritas direkt tog startsidan från 2,5 till 2,0 s. Det är under vår gräns på 2,5 s, så hastighet var inget skäl att byta.

## Vad det kostar

- Guiderna går knappt att hitta med en sökmotor, och en delad länk saknar titel och bild.
- Den som följer en gammal länk ser "Guiden hittades inte", men en sökmotor ser en fungerande sida.

## Vad som hade fått oss att byta

- **Krav på att hittas:** redaktionen vill att guiderna ska synas i sökresultat, eller gå att dela med förhandsvisning.
- **Långsammare sidor:** en guidesida ligger över 2,5 s i jobbet *Prestanda*, till exempel när guiderna får riktiga bilder.

Då flyttar vi bara `/guider` till SSG eller SSR. Resten kan vara kvar som det är, eftersom API:et redan är skilt från klienten.
