// Utrecht: wat de kaart niet weet. De Domtoren, de wieken van Rijn en Zon en wat Utrechters zoal zeggen.
import './stadtekst.js';
import { haak } from '../../engine/kern/haken.js';
import { bouwOud, draaiMolen } from './oud.js';
import './praatjes.js';
import './fun.js';
haak('bouwLaat', bouwOud);
haak('omgeving', draaiMolen);
