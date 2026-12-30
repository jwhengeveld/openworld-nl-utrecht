# Waar deze stad vandaan komt

Deze stad is begonnen als ombouw van [slop-utrecht](https://github.com/bertt/slop-utrecht) van bertt, dat weer voortkomt uit [slop-newyork](https://github.com/mrdoob/slop-newyork) van mrdoob (beide MIT, © 2026 Mr.doob).

Uit slop-utrecht komen de bomenkaart van de gemeente (2026), de Domtoren als middelpunt van de kaart, de startplek en het idee voor de titelbeelden. De rest is opnieuw opgebouwd met de pijplijn van de Openworld Engine: grond, water, gebouwen, hoogte, wegen, sporen, dienstregeling, borden en winkels.

## Nagebouwd

- **Domtoren:** de hoogtes zijn de gepubliceerde maten. De breedte van het tweede vierkant en van de lantaarn is geschat.
- **Molen Rijn en Zon:** stelling en draaiende wieken; de romp komt uit de 3D-kaart.

## Wat (nog) niet klopt

- De werfkelders zijn niet te betreden en de grachtbruggen zijn eenvoudige brugdekken in plaats van gemetselde bogen.
- Winkels komen uit OpenStreetMap en zijn niet ter plaatse gecontroleerd.
- Gevels en ramen zijn ingevuld naar bouwjaar en soort, niet nagemeten.

## Opnieuw bouwen

`scripts/pijplijn.json` hoort in `game/steden/utrecht/` en `scripts/bomenlijst.py` in `tools/bronnen/` van de [engine](https://github.com/jwhengeveld/openworld-engine). Het script maakt van de bomenkaart een lijst met plek en vorm.

### Bestanden voor een nieuwe bouw

| Bestand in `scripts/` | Waar het hoort of wat het doet |
|---|---|
| `engine-2.6.3.patch` | kleine aanpassingen aan de engine en de bouwscripts die deze bouw gebruikte: `git apply` op versie 2.6.3 |
| `pijplijn.json` | `game/steden/utrecht/pijplijn.json` |
| `winkels.txt` | `tools/winkels/utrecht.txt`, uit OpenStreetMap (ODbL) |
| `bomen.json` | `tools/bomen/utrecht.json` |
| `inhoud.py` | schrijft teksten, plekken en opdrachten in `stad.json` en `taal/`; leest `wijken.json`, `racenamen.json` en `vrije-plekken.json` ernaast |

Wat nog nagevraagd moet worden staat in [open-vragen.json](open-vragen.json). Wie Utrecht goed kent is welkom om te helpen.
