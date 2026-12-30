"""Boomsoorten uit de bomenkaart van een gemeente -> tools/bomen/<stad>.json, voor pijplijn.json: "bomenlijst": "<stad>.json".
STAD=<id> python3 tools/bronnen/bomenlijst.py <bestand.json>     {"source": …, "trees": [{"lon", "lat", "latin", "planted"}, …]}

De plek en de hoogte van de meeste bomen weet de pijplijn al (BGT en hoogtekaart); deze lijst zegt welke vorm een boom heeft
en vult bomen aan die in de BGT ontbreken. Uitvoer: {"bron", "bomen": [[x, y, vorm, plantjaar], …]}, y = noord.
Vorm: 0 breed, 1 slank, 2 klein, 3 naaldboom (zoals in tools/objects.py)."""
import json
import os
import re
import sys

from pyproj import Transformer

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from stad import CX, CY, X0, X1, Y0, Y1, STAD   # noqa: E402
from bronnen.ophalen import bewaar   # noqa: E402

NAALD = r'^(Taxus|Pinus|Picea|Abies|Cedrus|Larix|Metasequoia|Taxodium|Sequoia|Thuja|Chamaecyparis|Cupress|Juniperus|Tsuga|Pseudotsuga|Araucaria|Cryptomeria)'
SLANK = r'^(Populus|Betula|Alnus)|fastig|italica|pyramid|column|erecta|stricta'
KLEIN = r'^(Prunus|Malus|Crataegus|Magnolia|Amelanchier|Cornus|Cercis|Laburnum|Parrotia|Morus|Corylus avellana|Syringa|Hibiscus|Mespilus|Euonymus|Rhus|Hamamelis|Acer (palmatum|ginnala|griseum))|globosum|umbraculifera|nana\b'


def vorm(latijn):
    """de vorm bij een wetenschappelijke naam, of None als de soort niet bekend is"""
    if not latijn or latijn.startswith('Niet'):
        return None
    return 3 if re.search(NAALD, latijn) else 2 if re.search(KLEIN, latijn, re.I) else 1 if re.search(SLANK, latijn, re.I) else 0


if __name__ == '__main__':
    J = json.load(open(sys.argv[1], encoding='utf-8'))
    rd = Transformer.from_crs(4326, 28992, always_xy=True).transform
    uit = []
    for t in J['trees']:
        x, y = rd(t['lon'], t['lat'])
        x, y = x - CX, y - CY
        if X0 < x < X1 and Y0 < y < Y1:
            uit.append([round(x, 1), round(y, 1), vorm(t.get('latin')), t.get('planted') or 0])
    pad = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bomen', STAD + '.json'))
    bewaar(pad, json.dumps({'bron': J.get('source', ''), 'bomen': uit}, separators=(',', ':')).encode())
    print(len(uit), 'bomen ->', pad)
