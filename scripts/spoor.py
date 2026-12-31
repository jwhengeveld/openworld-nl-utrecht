"""Herstelt het tram- en treinspoor in data/world.json na een nieuwe bouw.
- De tram gaat door de tunnel onder het spoor door naar het Jaarbeursplein en de Graadt van Roggenweg. De bouwer ziet de tunnel als een
  gelijkvloerse kruising, knipt de lijn daar af en legt het tramspoor op de hoogte van de treinen.
- Bij Vaartsche Rijn ligt al het spoor op het viaduct. De bron meet daar soms de grond eronder.
Invoer: scripts/spoorhoogte.json, langs de sporen gemeten in het spel: {naam: [[x, y, terrein, dek of null, klasse], ...]}.
Gebruik: python3 scripts/spoor.py (vanuit het pakket, een keer na elke bouw)"""
import json
import math
import os

HIER = os.path.dirname(os.path.abspath(__file__))
PAD = os.path.join(HIER, '..', 'data', 'world.json')
W = json.load(open(PAD, encoding='utf-8'))
if W.get('spoorhersteld'):
    raise SystemExit('het spoor is al hersteld')
MEET = json.load(open(os.path.join(HIER, 'spoorhoogte.json'), encoding='utf-8'))
ONDER = lambda p: -1010 < p[0] < -850 and 150 < p[1] < 235   # de tunnel met zijn hellingen
DEKJE = lambda p: -872 < p[0] < -770 and 45 < p[1] < 235   # de helling ervoor, op een dek dat de bron los van de grond heeft
WEST = -1488          # hier houdt de kaart op, met wat ruimte voor het keren
VIADUCT = (-75, 390, -1510, -1215)
# haltes op het nieuwe stuk: naam, midden per richting (heen naar het westen, terug naar het oosten), halve lengte, rand van het perron
HALTES = json.load(open(os.path.join(HIER, 'spoorhaltes.json'), encoding='utf-8'))


def punten(r):
    return [list(r[i:i + 3]) for i in range(0, len(r), 3)]


def plat(P):
    return [round(v, 2) for p in P for v in p]


def lengtes(P):
    s = [0.0]
    for a, b in zip(P, P[1:]):
        s.append(s[-1] + math.dist(a[:2], b[:2]))
    return s


def glad(P, breed):
    """hoogte middelen over een venster van breed meter aan weerskanten"""
    s, uit = lengtes(P), []
    for i, p in enumerate(P):
        w = [(max(0.0, 1 - abs(s[j] - s[i]) / breed), q[2]) for j, q in enumerate(P)]
        t = sum(a for a, _ in w)
        uit.append([p[0], p[1], sum(a * h for a, h in w) / t])
    return uit


def in_viaduct(p):
    return VIADUCT[0] < p[0] < VIADUCT[1] and VIADUCT[2] < p[1] < VIADUCT[3]


GROND = [q for n, r in MEET.items() if n.startswith('rail') for q in r]
DEK = [q for r in MEET.values() for q in r if q[3] is not None and in_viaduct(q)]


def dichtst(L, p):
    q = min(L, key=lambda q: (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)
    return q, math.dist(q[:2], p[:2])


# ---------- 1. de tunnel: van het eind van de lijn over de rails door naar het westen
RAILS = [punten(r) for r in W['rails']]


def hoek(a, b):
    return math.atan2(b[1] - a[1], b[0] - a[0])


def verschil(a, b):
    return abs((a - b + math.pi) % (2 * math.pi) - math.pi)


def door(begin, richting):
    """volgt de rails vanaf een punt, bij elke kruising rechtdoor; geeft de punten en de gebruikte stukken"""
    i, k, d = min(((i, k, math.dist(p[:2], begin[:2])) for i, r in enumerate(RAILS) for k, p in enumerate(r)), key=lambda t: t[2])
    assert d < 6, 'het eind van de tramlijn ligt niet op het spoor'
    r = RAILS[i]
    if (k == 0 or k == len(r) - 1) and len(r) < 3:
        return [], []
    voor = k + 1 < len(r) and verschil(hoek(r[k], r[k + 1]), richting) < math.pi / 2
    P, gebruikt = (r[k:] if voor else r[k::-1]), [i]
    while P[-1][0] > WEST - 5:
        nu = hoek(P[-2], P[-1])
        kan = []
        for j, q in enumerate(RAILS):
            if j not in gebruikt:
                for v in (q, q[::-1]):
                    d = math.dist(v[0][:2], P[-1][:2])
                    # losse stukjes van minder dan 5 m (soms een paar na elkaar) staan niet in de bron van het spel: daar overheen kijken
                    if d < .3 or d < 35 and verschil(hoek(P[-1], v[0]), nu) < (.2 if d < 12 else .07):
                        kan.append((verschil(hoek(v[0], v[min(2, len(v) - 1)]), nu) + d * .004, j, v))
        if not kan or min(kan)[0] > .6:
            break
        _, j, v = min(kan)
        gebruikt.append(j)
        P = P + v[1:]
    return P, gebruikt


def stap(P, d=4.0):
    """punten om de d meter, zonder dubbele"""
    s, uit, t = lengtes(P), [], 0.0
    j = 0
    while t <= s[-1]:
        while j < len(s) - 2 and s[j + 1] < t:
            j += 1
        u = (t - s[j]) / max(1e-6, s[j + 1] - s[j])
        uit.append([a + (b - a) * u for a, b in zip(P[j], P[j + 1])])
        t += d
    return uit


def grond(P):
    """legt het stuk tramspoor bij en onder de treinen op de grond, dus op de bodem van de tunnel"""
    def z(p):
        q = dichtst(GROND, p)[0]
        if DEKJE(p):
            if -814 < p[0] and 84 < p[1] < 117:
                return 4.95   # tussen het dek en de grond meet de bron de straat eronder
            return q[3] + .1 if q[3] is not None else q[2]
        return q[2] + .03 if ONDER(p) else p[2]
    return glad([[p[0], p[1], z(p)] for p in P], 14)


tunnel, W_lijn20 = {}, []
for l in W['lijnen']:
    if l['n'] not in ('20', '21') or min(l['r'][0][0::3]) < -1400:
        continue
    for d in (0, 1):
        P = punten(l['r'][d])
        if d:
            P = P[::-1]
        erbij, stukken = door(P[-1], hoek(P[-3], P[-1]))
        assert erbij[-1][0] < WEST, ('de weg naar het westen loopt dood', erbij[-1])
        tunnel.update(dict.fromkeys(stukken))
        erbij = grond([p for p in stap(erbij) if p[0] > WEST])
        eind = [p for p in erbij if math.dist(p[:2], P[-1][:2]) > 2]
        P = grond(P) if any(DEKJE(p) for p in P) else P
        oud = lengtes(P)[-1]
        N = P + eind
        s = lengtes(N)
        # de laatste meters van het oude stuk en het begin van het nieuwe lopen in elkaar over
        N = [n if abs(a - oud) > 30 else g for n, g, a in zip(N, glad(N, 14), s)]
        for h in HALTES:
            m = h['plek'][d]
            i = min(range(len(N)), key=lambda i: math.dist(N[i][:2], m))
            assert math.dist(N[i][:2], m) < 4, h
            l['p'][d].append([h['naam'], round(s[i] - h['half']), round(s[i] + h['half']), h['kant'][d] * (-1 if d else 1), *h['rand'], 0])
        if d:
            # terug loopt van west naar oost: alles omdraaien
            N, L_ = N[::-1], s[-1]
            nieuw = {h['naam'] for h in HALTES}
            schuif = L_ - oud
            l['p'][d] = sorted([[p[0], round(L_ - p[2]), round(L_ - p[1]), -p[3], *p[4:]] if p[0] in nieuw else [p[0], round(p[1] + schuif), round(p[2] + schuif), *p[3:]] for p in l['p'][d]], key=lambda p: p[1])
        l['r'][d] = plat(N)
    W_lijn20 = l['r']
    l['naad'][0] = round(math.dist(l['r'][0][-3:-1], l['r'][1][:2]), 1)
weg = []
for i in tunnel:
    # alleen wat onder de treinen door gaat of er vlak voor ligt; de rest lag al goed
    if all(ONDER(p) for p in RAILS[i]) and lengtes(RAILS[i])[-1] < 60:
        weg.append(i)
    elif any(ONDER(p) or DEKJE(p) for p in RAILS[i]):
        RAILS[i] = [n if ONDER(p) or DEKJE(p) else p for n, p in zip(grond(RAILS[i]), RAILS[i])]
RAILS = [r for i, r in enumerate(RAILS) if i not in weg]
if tunnel:
    # onder de treinen door ligt per richting een heel stuk, van tunnelmond tot tunnelmond
    for r in W_lijn20:
        RAILS.append([p for p in punten(r) if -971 < p[0] < -897 and 172 < p[1] < 218])


# ---------- 1b. gaatjes van minder dan 6 m in de rails dichten: de bouwer sloeg korte stukjes over
def eind_van(r, k):
    return (r[0], hoek(r[min(2, len(r) - 1)], r[0])) if k == 0 else (r[-1], hoek(r[-min(3, len(r))], r[-1]))


EIND = [(i, k, *eind_van(r, k)) for i, r in enumerate(RAILS) for k in (0, 1)]
los = [e for e in EIND if not any(f[0] != e[0] and math.dist(f[2][:2], e[2][:2]) < .3 and verschil(f[3], e[3] + math.pi) < .6 for f in EIND)]
dicht = set()
for i, k, p, h in los:
    kan = [(math.dist(p[:2], q[:2]), j, m, q) for j, m, q, g in EIND if j != i and .3 < math.dist(p[:2], q[:2]) < 6 and verschil(hoek(p, q), h) < .12 and verschil(g + math.pi, h) < .2 and abs(p[2] - q[2]) < .5]
    if kan:
        _, j, m, q = min(kan)
        s = tuple(sorted([(i, k), (j, m)]))
        if s not in dicht:
            dicht.add(s)
            RAILS.append([p, [(a + b) / 2 for a, b in zip(p, q)], q])
print('gaatjes in de rails gedicht:', len(dicht))


# ---------- 2. het viaduct bij Vaartsche Rijn
def op_dek(P, tram):
    if not any(in_viaduct(p) for p in P):
        return P
    uit = []
    for p in P:
        q, w = dichtst(DEK, p) if in_viaduct(p) else (None, 99)
        uit.append([p[0], p[1], q[3] + (0 if q[4] == 19 else .14)] if w < 26 and (tram or abs(q[3] - p[2]) < .7) else p)
    g = glad(uit, 18)
    return [n if in_viaduct(p) else p for n, p in zip(g, P)]


tramrijlijn = [p for l in W['lijnen'] for r in l['r'] for p in punten(r) if in_viaduct(p)]
W['rails'] = [plat(op_dek(P, any(in_viaduct(p) for p in P) and sum(dichtst(tramrijlijn, p)[1] < 1.2 for p in P if in_viaduct(p)) > 3)) for P in RAILS]
for l in W['lijnen']:
    l['r'] = [plat(op_dek(punten(r), True)) for r in l['r']]
for t in W['treinen']:
    t['r'] = plat(op_dek(punten(t['r']), False))
W['spoorhersteld'] = 1
json.dump(W, open(PAD, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for l in W['lijnen']:
    print(l['n'], [round(lengtes(punten(r))[-1]) for r in l['r']], l['naad'], [[x[:4] for x in p] for p in l['p']])
print('stukken spoor door de tunnel:', len(tunnel))
