// Geheimen en leesteksten die alleen in Utrecht kloppen. Wat er staat volgt uit stad.json; de rest van de geheimen zit in elke stad (spellen/grap).
import { G } from '../../engine/kern/core.js';
import { on } from '../../engine/kern/input.js';
import { STAD } from '../../engine/kern/stad.js';
import { pl } from '../../engine/speler/player.js';
import { EIGEN_GEHEIM, EIGEN_TEKST } from '../../spellen/grap/eigen.js';
import { t } from './taal/index.js';

const bij = (id, r) => {
  const p = STAD.plekken.find(q => q[0] === id);
  return !!p && Math.hypot(p[2] - pl.x, p[3] - pl.z) < r;
};
let groet = -99;
on('KeyH', () => {
  if (pl.mode === 'walk') groet = G.time;
});

EIGEN_GEHEIM.push(
  {
    id: 'ut-onderdoor',
    get naam() {
      return t('geheim.ut-onderdoor.naam');
    },
    get tip() {
      return t('geheim.ut-onderdoor.tip');
    },
    get zin() {
      return t('geheim.ut-onderdoor.zin');
    },
    euro: 6,
    toets: () => pl.mode === 'walk' && Math.hypot(pl.x + 5.55, pl.z + 3.95) < 4,
  },
  {
    id: 'ut-pandhof',
    get naam() {
      return t('geheim.ut-pandhof.naam');
    },
    get tip() {
      return t('geheim.ut-pandhof.tip');
    },
    get zin() {
      return t('geheim.ut-pandhof.zin');
    },
    euro: 7,
    toets: c => pl.mode === 'walk' && bij('pandhof', 12) && c.stil > 15,
  },
  {
    id: 'ut-haas',
    get naam() {
      return t('geheim.ut-haas.naam');
    },
    get tip() {
      return t('geheim.ut-haas.tip');
    },
    get zin() {
      return t('geheim.ut-haas.zin');
    },
    euro: 8,
    toets: () => bij('neude', 22) && G.time - groet < 1,
  },
  {
    id: 'ut-ufo',
    get naam() {
      return t('geheim.ut-ufo.naam');
    },
    get tip() {
      return t('geheim.ut-ufo.tip');
    },
    get zin() {
      return t('geheim.ut-ufo.zin');
    },
    euro: 9,
    toets: c => pl.mode === 'walk' && (c.uur > 22 || c.uur < 5) && bij('inktpot', 45) && c.stil > 4,
  },
  {
    id: 'ut-kerken',
    get naam() {
      return t('geheim.ut-kerken.naam');
    },
    get tip() {
      return t('geheim.ut-kerken.tip');
    },
    get zin() {
      return t('geheim.ut-kerken.zin');
    },
    euro: 12,
    toets: (c, m) => {
      for (const p of ['domkerk', 'pieterskerk', 'janskerkhof']) if (bij(p, 24)) m[p] = G.time;
      return ['domkerk', 'pieterskerk', 'janskerkhof'].every(p => m[p] && G.time - m[p] < 300);
    },
  }
);

EIGEN_TEKST.push(
  ['domtoren', 'plaquette', () => t('lees.domtoren')],
  ['domkerk', 'plaquette', () => t('lees.domkerk')],
  ['pandhof', 'verboden', () => t.lijst('lees.pandhof')],
  ['oudegracht', 'briefje', () => t('lees.oudegracht')],
  ['neude', 'plaquette', () => t('lees.neude')],
  ['inktpot', 'verboden', () => t.lijst('lees.inktpot')],
  ['letters', 'plaquette', () => t('lees.letters')],
  ['rijnenzon', 'verboden', () => t.lijst('lees.rijnenzon')],
  ['station', 'briefje', () => t('lees.station')],
  ['nijntjelicht', 'briefje', () => t('lees.nijntjelicht')]
);
