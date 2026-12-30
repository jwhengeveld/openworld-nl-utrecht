// Wat alleen een Utrechter zegt. Komt bij de regels die in elke stad gelden (spellen/praat/teksten.js); kort, droog en aardig houden.
import { REGELS } from '../../spellen/praat/teksten.js';
import { t } from './taal/index.js';
/** bij welke gelegenheid; de zinnen staan in taal/ onder praat */
const BIJ = ['stad', 'water', 'markt', 'halte', 'zomer', 'winter', 'nacht', 'park', 'autohard'];
for (const k of BIJ) REGELS[k]?.push(() => t.lijst('praat.' + k));
