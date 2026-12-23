# Poen of Pech

Een gratis 3D-gameshow voor de feestdagen, half bordspel, half tv-show. Je speelt hem op de tv, met je telefoon als afstandsbediening. Gemaakt door [SharpClicks](https://sharpclicks.nl).

*Free Dutch 3D party game that runs in your browser. Phones act as controllers over your own wifi. No accounts, no installs besides Node.js, no dependencies.*

**Eerst even kijken?** Open [het spel in je browser](https://jesse-sharpclicks.github.io/poen-of-pech/) op een laptop. Daar speel je met toetsenbord en muis. Wil je met telefoons spelen, volg dan de stappen bij [Spelen](#spelen).

![Het beginscherm van Poen of Pech](schermen/begin.jpg)

## Wat is het?

Twee teams van twee lopen rondjes door een besneeuwd stadje. Op elk vakje gebeurt iets: gratis poen, een klusje, pech, of Rinus de rat die je geld komt jatten. Na elke ronde gaat iedereen naar het theater van Ollie Bol voor een van de elf spellen. Wie aan het eind de meeste poen heeft, wint.

Er spelen ook twee mensen mee als gastkoppel. Zij zitten niet in een team, maar zijn de jury en drinken mee als beide teams het goed hebben. En een van de vier spelers krijgt een geheime rol: het hulpje van Rinus.

| De stad | Zes telefoons doen mee |
| --- | --- |
| ![Het speelbord](schermen/stad.jpg) | ![Een spel op de tv met zes telefoons eronder](schermen/telefoons.jpg) |

## Spelen

Je hebt nodig: een laptop aan de tv, telefoons op dezelfde wifi, en [Node.js](https://nodejs.org) 18 of nieuwer.

1. Klik hierboven op **Code** en dan **Download ZIP**, en pak het bestand uit.
2. **Windows:** dubbelklik op `Start Poen of Pech.cmd`. Vraagt Windows of het programma op je netwerk mag? Kies dan toestaan voor privénetwerken, anders komen de telefoons er niet in.
   **Mac of Linux:** open een terminal in de map, typ `node server.mjs` en ga in je browser naar `http://localhost:3113`.
3. Scan de QR-code op de tv met je telefoon, kies je plek en vul je naam in.
4. Het gastkoppel drukt op **Start de show**.

Liever geen telefoons? Open dan `index.html` in Chrome of Edge en speel met het toetsenbord en de muis.

Een show van zes rondes duurt naar schatting 35 tot 50 minuten. In het beheer kun je ook voor drie of negen rondes kiezen.

## Zelf aanpassen

Klik op het beginscherm op **Beheer**. Daar kun je:

- namen invullen en het aantal rondes kiezen
- spellen uitzetten die je niet wilt spelen
- je eigen klusjes, pechkaarten, vragen en geheime opdrachten schrijven
- alles opslaan als bestand en op een andere computer weer inladen

![Het beheer](schermen/beheer.jpg)

Wil je verder sleutelen? Alles is gewone JavaScript, zonder bouwstap en zonder pakketten.

| Bestand | Wat zit erin |
| --- | --- |
| `onderdelen/inhoud.js` | Alle teksten en kaartjes |
| `onderdelen/spellen.js` | De elf spellen |
| `onderdelen/spel.js` | Het verloop van de show, de stand en de finale |
| `onderdelen/stad.js`, `theater.js`, `poppen.js` | De 3D-wereld en de poppetjes |
| `onderdelen/tel.js`, `telefoon.js` | De tv-kant en de telefoonkant van de afstandsbediening |
| `server.mjs` | Het doorgeefluik tussen tv en telefoons |
| `gereedschap/muziek.mjs` | Maakt de muziek |

De zinnen onder `LIJNEN` zijn ingesproken. Verander je die tekst, dan klopt de stem niet meer.

## Goed om te weten

- Het spel stuurt niets naar internet. Namen en instellingen blijven op je eigen computer en telefoon.
- Speel je met alcohol? Dan alleen boven de 18, en ken je grens. Met fris is het spel net zo leuk.
- Getest in Chrome op Windows. Op Mac en Linux is het nog niet uitgeprobeerd.

## Licentie

De code is open source onder de [MIT-licentie](LICENSE): gebruiken, aanpassen en delen mag. Voor de ingesproken stemmen, het logo van SharpClicks en een paar onderdelen van anderen gelden eigen regels. Die staan in [licenties/LEESMIJ.md](licenties/LEESMIJ.md).

## Wie zit hierachter?

[SharpClicks](https://sharpclicks.nl) is een AI-bureau voor het mkb. Zoek in de stad maar eens naar ons kantoor. Iets gemaakt met dit spel, of een leuk nieuw kaartje bedacht? Laat het weten via [LinkedIn](https://www.linkedin.com/company/sharpclicks).
