// De teksten uit stad.json in de taal van de speler. stad.json blijft de Nederlandse bron; hier wordt elk veld dat in taal/ onder `stad` staat
// een getter. Zo blijven de objecten dezelfde en leest elk spel vanzelf de goede taal, ook als die onderweg wisselt.
// Namen van plekken, straten en haltes blijven Nederlands: die hebben daar geen sleutel.
import { STAD } from '../../engine/kern/stad.js';
import { taal } from '../../engine/kern/taal/taal.js';
import { t } from './taal/index.js';

/** velden die zichzelf opzoeken op het moment dat iemand ze leest */
export function levend(o, velden) {
  for (const k in velden) Object.defineProperty(o, k, { get: velden[k], enumerable: true, configurable: true });
  return o;
}
const vertaal = (o, k, sleutel) => {
  const bron = o?.[k];
  if (bron === undefined || !t.heeft('stad.' + sleutel)) return;
  levend(o, {
    [k]: () => (taal() === 'nl' ? bron : Array.isArray(bron) ? t.lijst('stad.' + sleutel) : t('stad.' + sleutel)),
  });
};

for (const p of STAD.plekken || []) {
  vertaal(p, 1, `plek.${p[0]}.naam`);
  vertaal(p, 5, `plek.${p[0]}.over`);
}
(STAD.rand || []).forEach((r, i) => vertaal(r, 4, `rand.${i}`));
for (const lijn in STAD.tram?.einde) vertaal(STAD.tram.einde, lijn, `tram.${lijn}`);
for (const m of STAD.missies || []) {
  const s = `missie.${m.id}.`;
  for (const k of ['naam', 'beller', 'lijn']) vertaal(m, k, s + k);
  vertaal(m.pickup, 2, s + 'ophalen');
  vertaal(m.mid, 2, s + 'langs');
  vertaal(m.deliver, 2, s + 'afleveren');
  m.opties.forEach((o, i) => {
    vertaal(o, 'label', `${s}optie${i}.label`);
    vertaal(o, 'sub', `${s}optie${i}.sub`);
  });
}
for (const r of STAD.races || []) vertaal(r, 'naam', `race.${r.id}`);
for (const b of STAD.kartbanen || []) {
  vertaal(b, 'naam', `kart.${b.id}.naam`);
  vertaal(b, 'tekst', `kart.${b.id}.tekst`);
}
(STAD.boeven || []).forEach((b, i) => {
  vertaal(b, 'title', `boef.${i}.titel`);
  vertaal(b, 'suspect', `boef.${i}.wie`);
});
for (const f of STAD.fietsrondes || []) {
  vertaal(f, 1, `fiets.${f[0]}.naam`);
  vertaal(f, 3, `fiets.${f[0]}.langs`);
}
(STAD.depots || []).forEach((d, i) => vertaal(d, 0, `depot.${i}`));
