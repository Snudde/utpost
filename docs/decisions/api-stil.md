# Beslut: GraphQL bredvid REST

**Datum:** 2026-10-15, uppdaterat 2026-12-17 · **Skrivet av:** Oskar, Benjamin, Kalle · **Underlag:** [mätningar, schema och endpoint-tabell](../underlag/api-stil.md)

**Beslut:** Listor och sammansatta vyer läses med GraphQL. Inloggning, bilder, turens detaljsida, webhooken från Contentful och hälsokontrollen går via REST.

## Bakgrund

Startsidan gjorde fem REST-anrop och använde en bråkdel av svaren. Turlistan skickade alla mätpunkter, fast vyn bara visar titel, guide och längd. Mätt i oktober:

| Vy | REST | GraphQL |
|---|---|---|
| Startsidan | 5 anrop, 31 kB | 1 anrop, 5,6 kB |
| Turlistan | 282 kB, 189 databasfrågor | 7,3 kB, 139 frågor. Efter DataLoader: 4 ([#66](https://github.com/Snudde/utpost/pull/66)) |

## Alternativ vi jämförde

| Alternativ | Varför inte |
|---|---|
| Bara REST, med en smal endpoint per vy | Varje ny vy kräver en ändring i API:et |
| Bara GraphQL | Filer saknar standard i GraphQL, och Docker och pipelinen behöver en statuskod från hälsokontrollen, inte `200` med `errors` |

## Vad det kostar

- **Två vägar till samma data, och båda måste skyddas.** `GET /api/tours` låg kvar i REST och lämnade ut e-post och `password_hash`, som GraphQL-schemat aldrig har släppt igenom. Den är borttagen i [#93](https://github.com/Snudde/utpost/pull/93).
- **Klienten bestämmer vad en fråga kostar.** `tours` har ett tak på 200 rader, men det finns ingen gräns för djup eller kostnad.
- **HTTP-cachen gör ingen nytta**, eftersom alla frågor är `POST`. Klienten cachar med urql i stället.

En sak har ändrats sedan beslutet: svarstyperna skrevs för hand, men kommer nu ur schemat med codegen. Ett felstavat fält stoppas i pipelinen.

## Vad som hade fått oss att byta

- **Till bara GraphQL för läsningar:** en REST-väg lämnar ut något som schemat hade stoppat, en gång till. Då flyttar vi turens detaljsida och tar bort resten.
- **Till mer REST:** någon utanför teamet ska läsa våra turer eller guider. Då behövs adresser som går att cacha och som inte kräver en GraphQL-klient.
