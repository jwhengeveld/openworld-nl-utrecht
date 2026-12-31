# Utrecht

De binnenstad van Utrecht op ware grootte, met de Domtoren, de Oudegracht en haar werven, het station, trams, treinen en bussen.

[![Speel deze stad](knop.svg)](https://jwhengeveld.github.io/openworld-engine/spel/?pakket=jwhengeveld/openworld-nl-utrecht)

Versie 1.0.2, 69 MB. Oorspronkelijke maker: [bertt](https://github.com/bertt), met [slop-utrecht](https://github.com/bertt/slop-utrecht). Dit is de stad voor de [Openworld Engine](https://github.com/jwhengeveld/openworld-engine).

## Spelen

Klik op de knop, of open het spel, kies bij Instellingen "Steden, spellen en uitbreidingen beheren" en dan "Zelf toevoegen via GitHub". Vul `jwhengeveld/openworld-nl-utrecht` in.

Dit pakket bevat eigen code. Die draait in het spel bij de speler en kan alles wat het spel kan. De speler ziet dat voor het toevoegen en kan de code bij Instellingen uitzetten.

## Hoe dit met de engine werkt

Deze repository bevat alleen de stad. Het spel zelf, de Openworld Engine, staat ergens anders en verandert hier niet door.

In `pack.json` staat van elk bestand de grootte en een controlegetal (SHA-256). Het spel leest eerst die lijst en haalt daarna alleen op wat het nog niet heeft. Elk bestand wordt nagekeken en dan op het apparaat van de speler bewaard. Er zit geen server tussen: de bestanden komen rechtstreeks van hier.

Staat er in `pack.json` een hoger nummer bij `versie`, dan biedt het spel de nieuwe versie aan wie dit pakket al heeft. Alleen de bestanden die veranderd zijn worden opnieuw opgehaald.

`engineMin` (hier 2.4.1) is de laagste versie van de engine waarmee dit werkt. Een ouder spel weigert het pakket en zegt waarom.

Iedereen kan dit pakket toevoegen door in het spel `jwhengeveld/openworld-nl-utrecht` in te vullen. In de lijst van goedgekeurde steden en spellen, die het spel zelf laat zien, komt het pas als de maker van de engine het in `aanbod.json` van de engine zet.

Meer hierover: [het formaat van een pakket](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/STADSPAKKET.md) en [het aanbod](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/AANBOD.md).

## Voor de maker

Na een nieuwe bouw van de stad: draai eerst `python3 scripts/spoor.py` (de tram door de tunnel naar het Jaarbeursplein) en daarna `tools/spoordak.py` uit de engine op deze map (geen daken, muren of hekken over het spoor).

1. Wijzig wat je wilt en hoog `versie` op in `pack.json` en `stad.json`.
2. Draai in de map van de engine `node tools/compileer.mjs uitgeven <deze map>` en daarna `node tools/compileer.mjs nakijken <deze map>`. Zonder de eerste stap kloppen de controlegetallen niet meer.
3. Push. Zet eenmalig GitHub Pages aan: Settings, Pages, Deploy from a branch, `main`, `/ (root)`. Het pakket staat dan op `https://jwhengeveld.github.io/openworld-nl-utrecht/`.
4. Zet eenmalig bij About (het tandwiel op de voorpagina van de repository) het onderwerp `openworld-stad`. Dan verschijnt het vanzelf in het spel in de lijst van anderen. Goedkeuring is niet nodig.

## Bronnen en licentie

- Naar slop-utrecht van bertt (MIT, © 2026 Mr.doob)
- BGT, BAG, AHN en luchtfoto: Kadaster, PDOK en Het Waterschapshuis
- Kaartgegevens: © OpenStreetMap-bijdragers (ODbL)
- Winkels, sporen en plekken: © OpenStreetMap-bijdragers (ODbL); dienstregeling: OVapi en Stichting OpenGeo
- Wijknamen en drukte: © CBS en Kadaster (CC BY 4.0)
- Bomen: bomenkaart gemeente Utrecht 2026, via slop-utrecht van bertt (MIT, © 2026 Mr.doob)

- gegevens: zie bronvermelding
- code: zie LICENSE
- beelden: zie LICENSE

Zie ook `LICENSE`. Kaartgegevens houden de licentie van hun bron.

---

## English

The old city of Utrecht at full scale, with the Dom Tower, the Oudegracht and its wharves, the station, trams, trains and buses.

Version 1.0.2, 69 MB. Original maker: [bertt](https://github.com/bertt), with [slop-utrecht](https://github.com/bertt/slop-utrecht). This is the city for the [Openworld Engine](https://github.com/jwhengeveld/openworld-engine).

### Playing

Use the button above, or open the game, go to Settings, "Manage cities, games and extensions", then "Add your own from GitHub" and enter `jwhengeveld/openworld-nl-utrecht`.

This package contains its own code. It runs in the player's game and can do everything the game can. The player is told before adding it and can switch it off.

### How this works with the engine

This repository holds only the city; the game itself, the Openworld Engine, lives elsewhere. `pack.json` lists every file with its size and SHA-256 checksum. The game reads that list first, downloads only what it does not have yet, checks each file and stores it on the player's device. A higher `version` (`versie`) is offered as an update. `engineMin` is the oldest engine version this works with.

More: [package format](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/en/PACKAGES.md) and [the catalogue](https://github.com/jwhengeveld/openworld-engine/blob/main/docs/en/CATALOGUE.md).

### For the maker

1. Change what you like and raise `versie` in `pack.json`.
2. In the engine folder run `node tools/compileer.mjs uitgeven <this folder>` and then `node tools/compileer.mjs nakijken <this folder>`.
3. Push and switch on GitHub Pages once (branch `main`, `/ (root)`). The package is then at `https://jwhengeveld.github.io/openworld-nl-utrecht/`.
4. Add the topic `openworld-stad` to the repository, so it shows up in the game's list of others. No approval is needed.
