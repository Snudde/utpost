> **Underlag.** Så här såg beslutet ut när det skrevs, med alla mätningar och jämförelser. Det som gäller i dag står i [`docs/decisions/rendering.md`](../decisions/rendering.md).

# Beslutsdokument: renderingsstrategi (M10)

**Datum:** 2026-12-01  
**Beslut:** Vi behåller **CSR (Client-Side Rendering)** i Vue/Vite bakom nginx för hela Utpost, inklusive guidesidorna (`/guider/:slug`). **SSG** (statisk generering) och **SSR** (serverside-rendering) väljs bort i nuläget.

---

## Bakgrund

Utpost är i dag en klassisk SPA som ritas i browsern. När man anropar en guidesida direkt med `curl` skickar nginx alltid samma [`client/index.html`](../../client/index.html) med status `200 OK` – oavsett om guiden finns eller inte:

```html
<!DOCTYPE html>
<html lang="">
  <head>
    ...
    <title>Vite App</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

Först när webbläsaren laddat JavaScript-bundlen, kört Vue Router och hämtat guiden från `/graphql` (där brödtexten kommer från Contentful via API:et, M9) ritas rubriken och innehållet. Guiderna är publikt, redaktionellt innehåll som ser likadant ut för alla, medan turer och bilduppladdning kräver inloggning.

---

## Alternativ vi jämförde

| Alternativ | Var guidesidan ritas | För | Emot |
|---|---|---|---|
| **CSR (valt)** | I browsern (Vue SPA bakom nginx) | Redan på plats, noll ny infrastruktur i staging, snabb efter gzip (~72 kB totalt, LCP ~2,0 s). Enkel koppling till Contentful-cachen via API:et. | Sökmotorer och `curl` får en tom `<div id="app">` och `<title>Vite App</title>`. Saknade guider ger `200` i stället för `404`. |
| **SSG (bortvalt)** | Vid bygge till statiska HTML-filer (t.ex. Nuxt `prerender: true`) | Färdig HTML direkt i svaret, bäst SEO och snabbast första rendering utan att vänta på JS/API. | Kräver att Contentfuls webhook triggar ett nytt bygge vid varje publicering av en guide eller notis. Kräver ett separat bygge-/hostingupplägg utöver vår nuvarande container. |
| **SSR (bortvalt)** | På en Node-server vid varje anrop (t.ex. Nuxt med `swr: 60`) | Riktig HTML, `<title>` och `404` för saknade guider utan fullt ombygge vid publicering. | Kräver en ny långlivad servercontainer i Azure Container Apps, vilket äter av vår delade gratiskvot (se [`hosting.md`](./hosting.md)) och ger mer drift att underhålla. |

**Avgörande:** Efter M10-optimeringarna (gzip, lazy-loading och direkt rendering av hero-rubrik) är prestandan redan god även på simulerad långsam mobil (LCP ~2,0 s). Att lägga till en SSR-server eller byggpipeline för SSG ger en kostnad i infrastruktur och komplexitet (särskilt ihop med Contentful-webhooken från M9) som inte är motiverad i projektets nuvarande skede.

---

## Vad som hade fått oss att byta

* **Krav på sökmotorindexering (SEO) och delningslänkar:** Om Utpost ska hittas via Google-sökningar på lednamn eller ge riktiga förhandsvisningar vid delning måste titel, beskrivning och status `404` finnas redan i HTML-svaret.
* **Tyngre guidesidor med bilder:** Om guiderna får många högupplösta bilder och innehållsblock som gör att mobil-LCP stiger över budgeten.

**Hur ett byte skulle se ut:** Eftersom GraphQL-API:et redan är frikopplat från klienten kan endast `/guider/**` flyttas till **SSG** (där Contentful-webhooken triggar ombygge) eller cachad **SSR** i en lättvikts-frontend, medan inloggade vyer (`/turer`, `/profil`, `/logga-in`) fortsätter som CSR.
