// De Domtoren van Utrecht (1321-1382) en de wieken van molen Rijn en Zon (1913).
// Plek, draaiing en plattegrond van de toren komen uit de BGT. De hoogtekaart is hier niet te gebruiken: die is van 2022, toen de toren tot boven in de
// steigers stond. De hoogtes zijn daarom de gepubliceerde maten: eerste vierkant 38,60 m, tweede 29,48 m, lantaarn 26 m, dak onder 64 graden, 112,32 m in totaal.
// De vorm is zelf nagebouwd en vereenvoudigd.
import * as T from 'three';
import { U, addSeg, tk, patch } from '../../engine/kern/core.js';
import { opTegel } from '../../engine/wereld/world.js';
import { GB } from '../../engine/bouw/geo.js';
import { inSpiegel, inVerte } from '../../engine/beeld/spiegel.js';
const PI = Math.PI,
  HP = PI / 2,
  { cos, sin } = Math,
  V = T.Vector3;
const STEEN = 1,
  LEI = 3,
  PLANK = 5,
  DOEK = 6;
const BAKSTEEN = [0.27, 0.165, 0.115],
  NIS = [0.15, 0.09, 0.065],
  ZAND = [0.43, 0.385, 0.3],
  LICHT = [0.5, 0.46, 0.38],
  LOOD = [0.17, 0.185, 0.19],
  LEIBLAUW = [0.085, 0.095, 0.11],
  DONKER = [0.018, 0.017, 0.016],
  WIT = [0.68, 0.68, 0.64],
  GOUD = [0.62, 0.42, 0.1],
  IJZER = [0.05, 0.052, 0.055],
  HOUT = [0.19, 0.14, 0.09],
  GROEN = [0.03, 0.075, 0.055];
/** x, z, hoogte van de grond en draaiing */
export const PLEK = {
  dom: [-5.55, -3.95, 5.35, 0.32],
  molen: [-398.5, -971.5, 2.4, -2.36],
};
/** halve zijde van de twee vierkanten, halve breedte en hoogte van de doorgang, straal van de lantaarn, en de hoogtes */
const R1 = 9.7,
  R2 = 7.9,
  R3 = 6.3,
  DG = 2.45,
  DH = 10.4,
  H1 = 38.6,
  H2 = 68.08,
  H3 = 94.1;

const op = (a, u, y, e) => [cos(a) * u + sin(a) * e, y, -sin(a) * u + cos(a) * e];
const balk = (b, x0, y0, z0, x1, y1, z1, w, d = w) => {
  const A = new V(x0, y0, z0),
    B = new V(x1, y1, z1),
    r = B.clone().sub(A),
    L = r.length();
  r.divideScalar(L);
  const s = Math.abs(r.y) > 0.99 ? new V(1, 0, 0) : new V(0, 1, 0).cross(r).normalize(),
    u = r.clone().cross(s);
  b.m.compose(
    A.add(B).multiplyScalar(0.5),
    new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(s, u, r)),
    new V(1, 1, 1)
  );
  return b.box(w, d, L);
};
/** spitsboog; onderkant op 0, h = hoogte tot waar de boog begint */
function spits(q, r, h) {
  q.moveTo(-r, 0);
  q.lineTo(r, 0);
  q.lineTo(r, h);
  q.quadraticCurveTo(r * 0.98, h + r * 0.95, 0, h + r * 1.75);
  q.quadraticCurveTo(-r * 0.98, h + r * 0.95, -r, h);
  q.lineTo(-r, 0);
  return q;
}
/** nis of venster: een vlak met een natuurstenen lijst, stijlen en eventueel galmborden */
function nis(b, a, d, y, w, h, { e = 0, vlak = NIS, dik = 0.3, stijlen = 1, bord = 0, regels = [] } = {}) {
  const r = w / 2,
    s = spits(new T.Shape(), r + dik, h);
  s.holes.push(spits(new T.Path(), r, h));
  b.part = vlak === NIS ? STEEN : 0;
  b.col(vlak)
    .mat(0.92)
    .at(...op(a, d + 0.02, y, e), 0, a + HP, 0)
    .add(new T.ShapeGeometry(spits(new T.Shape(), r, h), 8));
  b.part = 0;
  b.col(ZAND)
    .mat(0.85)
    .at(...op(a, d - 0.05, y, e), 0, a + HP, 0)
    .add(new T.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false, curveSegments: 8 }));
  for (let k = 1; k <= stijlen; k++) {
    const u = -r + (w * k) / (stijlen + 1),
      top = h + r * 1.75 * (1 - Math.pow(Math.abs(u) / r, 1.3)) - 0.1;
    b.at(...op(a, d + 0.14, y + top / 2, e + u), 0, a, 0).box(0.24, top, 0.17);
  }
  for (const v of regels) b.at(...op(a, d + 0.14, y + v, e), 0, a, 0).box(0.22, 0.22, w);
  if (bord) {
    b.col([0.1, 0.085, 0.07]).mat(0.8);
    for (let k = 0.5; k < h; k += 0.62) b.at(...op(a, d + 0.08, y + k, e), 0, a, -0.5).box(0.3, 0.05, w * 0.97);
  }
}
/** opengewerkte balustrade rond een vierkant (n = 4) of achtkant */
function hek(b, r, y, n, h = 1.2) {
  const P = k => {
    const a = (k / n) * 2 * PI + PI / n;
    return [cos(a) * r, sin(a) * r];
  };
  b.part = 0;
  b.col(ZAND).mat(0.85);
  for (let k = 0; k < n; k++) {
    const [x0, z0] = P(k),
      [x1, z1] = P(k + 1),
      m = n === 4 ? 16 : 6;
    balk(b, x0, y + h, z0, x1, y + h, z1, 0.24, 0.18);
    balk(b, x0, y + 0.1, z0, x1, y + 0.1, z1, 0.26, 0.2);
    for (let i = 0; i < m; i++) {
      const u = i / m;
      b.bar(x0 + (x1 - x0) * u, y, z0 + (z1 - z0) * u, x0 + (x1 - x0) * u, y + h, z0 + (z1 - z0) * u, i ? 0.07 : 0.16, 4);
    }
  }
}
/** torentje met een punt op een hoek */
function pinakel(b, x, y, z, w, h) {
  b.part = 0;
  b.col(ZAND)
    .mat(0.85)
    .at(x, y + h * 0.28, z)
    .box(w, h * 0.56, w);
  b.at(x, y + h * 0.57, z).box(w * 1.3, h * 0.05, w * 1.3);
  b.at(x, y + h * 0.79, z, 0, PI / 4, 0).cyl(0.04, w * 0.66, h * 0.42, 4);
}
const HOEK = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

function domtoren() {
  const b = new GB();
  // eerste vierkant: twee zware helften met de doorgang ertussen, daarboven een geheel
  const dz = R1 - DG;
  b.part = STEEN;
  b.col(BAKSTEEN).mat(0.92);
  for (const s of [-1, 1]) b.at(0, DH / 2 - 0.5, s * (DG + dz / 2)).box(R1 * 2, DH + 1, dz);
  b.at(0, (DH + H1) / 2, 0).box(R1 * 2, H1 - DH, R1 * 2);
  {
    // het gewelf van de doorgang
    const q = new T.Shape(),
      y = 6.3;
    q.moveTo(-DG, y);
    q.quadraticCurveTo(-DG * 0.98, y + 2.4, 0, DH - 0.35);
    q.quadraticCurveTo(DG * 0.98, y + 2.4, DG, y);
    q.lineTo(DG, DH + 0.02);
    q.lineTo(-DG, DH + 0.02);
    q.lineTo(-DG, y);
    b.at(-R1, 0, 0, 0, HP, 0).add(new T.ExtrudeGeometry(q, { depth: R1 * 2, bevelEnabled: false, curveSegments: 10 }));
  }
  // de steunberen zitten verstopt op de hoeken
  for (const [x, z] of HOEK) {
    b.part = STEEN;
    b.col(BAKSTEEN).at(x * (R1 - 0.75), H1 / 2 - 0.5, z * (R1 - 0.75)).box(2.1, H1 + 1, 2.1);
    b.part = 0;
    b.col(ZAND).mat(0.85);
    for (let y = 3; y < H1; y += 4.4) b.at(x * (R1 - 0.75), y, z * (R1 - 0.75)).box(2.2, 0.32, 2.2);
  }
  b.part = 0;
  b.col(ZAND).mat(0.85);
  // plint, niet voor de doorgang langs
  for (const s of [-1, 1]) b.at(0, 0.5, s * (DG + dz / 2 + 0.06)).box(R1 * 2 + 0.5, 1.3, dz + 0.12);
  for (const y of [12, 23.4, 37.4]) b.at(0, y, 0).box(R1 * 2 + 0.45, 0.34, R1 * 2 + 0.45);
  b.at(0, H1 - 0.1, 0).box(R1 * 2 + 1, 0.5, R1 * 2 + 1);
  for (let k = 0; k < 4; k++) {
    const a = k * HP,
      poort = k % 2 === 0;
    if (poort) {
      // omlijsting van de poort
      const s = spits(new T.Shape(), DG + 0.75, 6.3);
      s.holes.push(spits(new T.Path(), DG, 6.3));
      b.part = 0;
      b.col(ZAND)
        .at(...op(a, R1 - 0.05, 0, 0), 0, a + HP, 0)
        .add(new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 10 }));
      nis(b, a, R1, 13, 4.4, 5.4, { vlak: [0.05, 0.062, 0.07], stijlen: 3, regels: [2.7], dik: 0.45 });
    } else nis(b, a, R1, 13, 4.2, 5.4, { stijlen: 2, regels: [2.7] });
    for (const e of [-5.4, 5.4]) {
      nis(b, a, R1, 2.2, 3.2, 6.4, { e, stijlen: 1 });
      nis(b, a, R1, 13, 3.2, 6.2, { e, stijlen: 1 });
    }
    for (const e of [-5.4, 0, 5.4]) nis(b, a, R1, 24.4, 3.3, 9.2, { e, stijlen: 1, regels: [4.6] });
  }
  hek(b, (R1 + 0.35) * Math.SQRT2, H1 + 0.15, 4, 1.35);
  for (const [x, z] of HOEK) pinakel(b, x * (R1 + 0.2), H1, z * (R1 + 0.2), 0.9, 4.6);

  // tweede vierkant: slanker, met drie hoge galmgaten aan elke kant
  b.part = STEEN;
  b.col(BAKSTEEN)
    .mat(0.92)
    .at(0, (H1 + H2) / 2, 0)
    .box(R2 * 2, H2 - H1, R2 * 2);
  for (const [x, z] of HOEK) {
    b.part = STEEN;
    b.col(BAKSTEEN).at(x * (R2 - 0.5), (H1 + H2) / 2, z * (R2 - 0.5)).box(1.6, H2 - H1, 1.6);
    b.part = 0;
    b.col(ZAND).mat(0.85);
    for (let y = H1 + 3; y < H2; y += 4) b.at(x * (R2 - 0.5), y, z * (R2 - 0.5)).box(1.7, 0.3, 1.7);
  }
  b.part = 0;
  b.col(ZAND).mat(0.85);
  for (const y of [42.6, 66.6]) b.at(0, y, 0).box(R2 * 2 + 0.4, 0.34, R2 * 2 + 0.4);
  b.at(0, H2 - 0.1, 0).box(R2 * 2 + 1, 0.5, R2 * 2 + 1);
  for (let k = 0; k < 4; k++)
    for (const e of [-4.3, 0, 4.3])
      nis(b, k * HP, R2, 43.6, 2.7, 18.6, { e, vlak: DONKER, stijlen: 1, bord: 1, regels: [6.2, 12.4], dik: 0.32 });
  hek(b, (R2 + 0.35) * Math.SQRT2, H2 + 0.15, 4, 1.3);
  for (const [x, z] of HOEK) pinakel(b, x * (R2 + 0.1), H2, z * (R2 + 0.1), 0.95, 8.5);

  // de lantaarn: acht pijlers van licht natuursteen waar je tussendoor kijkt
  const zij = 2 * R3 * Math.tan(PI / 8),
    open = zij - 1.5;
  b.part = 0;
  b.col(LICHT).mat(0.85);
  b.at(0, H2 + 1, 0, 0, PI / 8, 0).cyl(R3 / cos(PI / 8), R3 / cos(PI / 8) + 0.3, 2.2, 8);
  for (let k = 0; k < 8; k++) {
    const h = (k * PI) / 4 + PI / 8,
      rr = R3 / cos(PI / 8);
    b.col(LICHT).at(...op(h, rr - 0.55, (H2 + H3) / 2, 0), 0, h, 0).box(1.5, H3 - H2, 1.45);
    b.at(...op(h, rr + 0.35, (H2 + 88) / 2, 0), 0, h, 0).box(0.7, 88 - H2, 0.6);
    const [x, , z] = op(h, rr + 0.35, 0, 0);
    pinakel(b, x, 88, z, 0.62, 4.6);
    const a = (k * PI) / 4,
      y0 = H2 + 2.1;
    // stijlen, tussenregels en de boog boven elk venster
    b.col(LICHT).mat(0.85);
    for (const e of [-open / 6, open / 6]) b.at(...op(a, R3 - 0.35, (y0 + 92) / 2, e), 0, a, 0).box(0.3, 92 - y0, 0.2);
    for (const y of [y0 + 7, y0 + 14]) b.at(...op(a, R3 - 0.35, y, 0), 0, a, 0).box(0.36, 0.4, zij);
    const q = new T.Shape(),
      r = open / 2 + 0.1,
      h0 = 88.6 - y0;
    q.moveTo(-zij / 2, h0);
    q.lineTo(-r, h0);
    q.quadraticCurveTo(-r * 0.98, h0 + r * 0.95, 0, h0 + r * 1.75);
    q.quadraticCurveTo(r * 0.98, h0 + r * 0.95, r, h0);
    q.lineTo(zij / 2, h0);
    q.lineTo(zij / 2, H3 - y0);
    q.lineTo(-zij / 2, H3 - y0);
    b.at(...op(a, R3 - 0.75, y0, 0), 0, a + HP, 0).add(
      new T.ExtrudeGeometry(q, { depth: 0.7, bevelEnabled: false, curveSegments: 8 })
    );
  }
  // klokken van het carillon in de lantaarn
  b.col([0.1, 0.13, 0.09]).mat(0.45, 0.6);
  for (const [y, n, r, s] of [
    [76, 6, 2.4, 0.75],
    [80.5, 8, 2.6, 0.5],
    [84.5, 10, 2.6, 0.36],
  ])
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * PI;
      b.at(cos(a) * r, y, sin(a) * r).cyl(s * 0.45, s, s * 1.7, 10);
    }
  b.col(IJZER).mat(0.5, 0.7);
  for (const y of [77.4, 81.6, 85.3]) for (const a of [0, HP]) balk(b, ...op(a, -R3 + 0.6, y, 0), ...op(a, R3 - 0.6, y, 0), 0.2, 0.26);
  b.part = 0;
  b.col(LICHT).mat(0.85);
  b.at(0, H3 + 0.15, 0, 0, PI / 8, 0).cyl(R3 / cos(PI / 8) + 0.5, R3 / cos(PI / 8) + 0.25, 0.7, 8);
  hek(b, R3 / cos(PI / 8) + 0.3, H3 + 0.45, 8, 1.1);
  // het dak, 64 graden steil, met het windvaantje erop
  const dak = (R3 - 0.35) * Math.tan((64 * PI) / 180);
  b.part = LEI;
  b.col(LEIBLAUW)
    .mat(0.6)
    .at(0, H3 + 0.5 + dak / 2, 0, 0, PI / 8, 0)
    .cyl(0.12, (R3 - 0.35) / cos(PI / 8), dak, 8);
  b.part = 0;
  b.col(LOOD).mat(0.5, 0.3);
  for (let k = 0; k < 8; k++) {
    const a = (k * PI) / 4 + PI / 8;
    balk(b, ...op(a, (R3 - 0.35) / cos(PI / 8), H3 + 0.55, 0), 0, H3 + 0.5 + dak, 0, 0.16, 0.12);
  }
  const top = H3 + 0.5 + dak;
  b.col(IJZER).mat(0.4, 0.8).bar(0, top - 0.4, 0, 0, 112.1, 0, 0.09, 6);
  b.bar(-0.8, 109.4, 0, 0.8, 109.4, 0, 0.05, 5);
  b.col(GOUD).mat(0.3, 0.9).at(0, top + 0.3, 0).sph(0.36, 10, 8);
  b.at(0.1, 111.4, 0).box(1.5, 0.8, 0.07);
  b.at(0, 112.2, 0).sph(0.12, 6, 5);
  return b.build();
}

// ---- Rijn en Zon: het lijf staat als pand in de kaart, wieken en stelling kent die niet
const AS = 28.6,
  STEL = 17.8;
function stelling() {
  const b = new GB(),
    n = 20,
    r0 = 5.6,
    r1 = 8.4,
    P = (k, r) => [cos((k / n) * 2 * PI) * r, sin((k / n) * 2 * PI) * r];
  for (let k = 0; k < n; k++) {
    const [x0, z0] = P(k, r1),
      [x1, z1] = P(k + 1, r1),
      [xi, zi] = P(k, r0),
      [xj, zj] = P(k + 1, r0);
    b.part = PLANK;
    b.col(HOUT).mat(0.85);
    const dek = [
      [
        [xi, STEL, zi],
        [x0, STEL, z0],
      ],
      [
        [xj, STEL, zj],
        [x1, STEL, z1],
      ],
    ];
    b.at().grid(dek, false).grid(dek, true);
    b.part = 0;
    b.col(GROEN).mat(0.6);
    balk(b, xi, STEL - 3.4, zi, x0, STEL - 0.1, z0, 0.2);
    b.col(WIT);
    balk(b, x0, STEL + 1.1, z0, x1, STEL + 1.1, z1, 0.08, 0.1);
    balk(b, x0, STEL + 0.55, z0, x1, STEL + 0.55, z1, 0.05, 0.07);
    b.bar(x0, STEL - 0.1, z0, x0, STEL + 1.15, z0, 0.05, 4);
  }
  return b.build();
}
/** wieken met 25 meter vlucht, as langs +x */
function wieken() {
  const b = new GB(),
    R = 12.4,
    r0 = 2.1,
    B = 1.95,
    hoek = r => ((3 + 20 * Math.pow(Math.max(0, 1 - (r - r0) / (R - r0)), 1.35)) * PI) / 180;
  b.col(IJZER).mat(0.45, 0.6).at(-0.6, 0, 0, 0, 0, HP).cyl(0.3, 0.34, 2.2, 14);
  b.at(0.15, 0, 0).box(1.0, 0.78, 0.78);
  for (let k = 0; k < 4; k++) {
    const c = cos(k * HP),
      s = sin(k * HP),
      dx = k % 2 ? 0.26 : -0.14,
      P = (r, q, x = 0) => [dx + x + q * Math.tan(hoek(Math.max(r, r0))), r * c - q * s, r * s + q * c];
    b.part = 0;
    b.col(GROEN).mat(0.45, 0.1);
    balk(b, dx, 0, 0, dx, R * c, R * s, 0.28);
    b.col(HOUT).mat(0.8);
    for (let i = 0; i <= 24; i++) {
      const r = r0 + ((R - r0) * i) / 24;
      b.bar(...P(r, 0.32), ...P(r, -B), 0.024, 4);
    }
    for (const q of [0.32, -0.7, -1.35, -B]) for (let i = 0; i < 6; i++) b.bar(...P(r0 + ((R - r0) * i) / 6, q), ...P(r0 + ((R - r0) * (i + 1)) / 6, q), 0.022, 4);
    // half opgerold zeil
    b.part = DOEK;
    b.col([0.32, 0.26, 0.2]).mat(0.9);
    const M = [];
    for (let i = 0; i <= 12; i++) {
      const r = r0 + 0.2 + ((R - 0.4 - r0) * i) / 12;
      M.push([P(r, 0, 0.06), P(r, -0.35, 0.09), P(r, -0.62, 0.05)]);
    }
    b.at().grid(M, true).grid(M, false);
  }
  return b.build();
}

let mt;
/** baksteen, lei, planken en zeildoek per hoekpunt; van ver vloeit het patroon weg zodat het niet flikkert (zelfde aanpak als in IJsselstein) */
const mat = () =>
  (mt ||= patch(new T.MeshStandardMaterial({ vertexColors: true }), {
    key: 'oudwerkUtrecht',
    vHead: 'attribute vec3 aRM; attribute float aP; varying vec3 vRM,vL,vLN; varying float vP;',
    vBegin: 'vRM=aRM; vP=aP; vL=position; vLN=normal;',
    fHead: 'varying vec3 vRM,vL,vLN; varying float vP;',
    fColor: /* glsl */ `if(vP>.5){ vec3 ln=normalize(vLN); vec3 lt=normalize(vec3(ln.z+1e-5,0.,-ln.x)); vec2 lp=vec2(dot(vL,lt),vL.y); float af=smoothstep(55.,12.,length(vW-cameraPosition)),vlek=fbm(lp*.45+vL.xz*.2);
 if(vP<2.5){ vec2 q=lp/vec2(.25,.085); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q); float v=smoothstep(0.,.07,f.x)*smoothstep(0.,.18,f.y); vec3 st=diffuseColor.rgb*mix(1.,.76+.48*h21(floor(q)),af); diffuseColor.rgb=mix(st,mix(st,vec3(.3,.27,.22),1.-v),af*.75)*(.78+.42*vlek); }
 else if(vP<3.5){ float r=vL.y/.21,f=fract(r); diffuseColor.rgb*=mix(1.,(.76+.48*h21(vec2(floor(r),floor(lp.x/.24+.5*mod(floor(r),2.)))))*mix(.5,1.,smoothstep(0.,.16,f)),af)*(.85+.3*vlek); }
 else if(vP<5.5){ float f=fract(lp.x/.16); diffuseColor.rgb*=(.8+.4*h11(floor(lp.x/.16)+3.7))*mix(1.,smoothstep(0.,.08,f)*.5+.5,af); }
 else diffuseColor.rgb*=.8+.45*fbm(lp*1.3+vL.zx*.4); }
 else diffuseColor.rgb*=.84+.3*fbm(vL.xz*.9+vL.y*.8);`,
    fRough: 'roughnessFactor=mix(vRM.x,vRM.x*.6,uWet);',
    fEmis: 'metalnessFactor=vRM.y; totalEmissiveRadiance+=diffuseColor.rgb*lampLight(vW,.8);',
  }));

let W = null;
export const draaiMolen = dt => {
  if (W) W.rotation.x += dt * (0.22 + 0.6 * U.uWind.value);
};
export function bouwOud(scene) {
  const m = mat(),
    zet = (geo, naam, o = scene) => {
      const q = new T.Mesh(geo, m);
      q.name = naam;
      q.castShadow = q.receiveShadow = true;
      inVerte(inSpiegel(q));
      o.add(q);
      return q;
    };
  {
    const [x, z, y, h] = PLEK.dom,
      q = zet(domtoren(), 'domtoren');
    q.position.set(x, y, z);
    q.rotation.y = h;
    q.updateMatrix();
    q.matrixAutoUpdate = false;
  }
  {
    const [x, z, y, h] = PLEK.molen,
      k = new T.Group(),
      a = new T.Group();
    k.position.set(x, y, z);
    k.name = 'rijnenzon';
    zet(stelling(), 'stelling', k);
    k.rotation.y = h;
    a.position.set(4.9, AS, 0);
    a.rotation.z = 0.14;
    k.add(a);
    W = zet(wieken(), 'wieken', a);
    W.rotation.x = 0.5;
    scene.add(k);
  }
  // waar je tegenaan loopt, per tegel van 250 m; de doorgang onder de toren blijft open
  const los = new Map(),
    [X, Z, Y, H] = PLEK.dom,
    bij = (p, q, y0, y1) => {
      const w = ([u, e]) => [X + cos(H) * u + sin(H) * e, Z - sin(H) * u + cos(H) * e],
        s = [...w(p), ...w(q), Y + y0, Y + y1],
        k = tk(Math.floor((s[0] + s[2]) / 500), Math.floor(-(s[1] + s[3]) / 500)),
        L = los.get(k);
      L ? L.push(s) : los.set(k, [s]);
    },
    ring = (r, y0, y1) => HOEK.forEach(([x, z], k) => bij([x * r, z * r], [HOEK[(k + 1) % 4][0] * r, HOEK[(k + 1) % 4][1] * r], y0, y1));
  for (const s of [-1, 1]) {
    bij([-R1, s * DG], [R1, s * DG], -1, DH);
    bij([-R1, s * R1], [R1, s * R1], -1, DH);
    for (const u of [-R1, R1]) bij([u, s * DG], [u, s * R1], -1, DH);
  }
  ring(R1, DH, H1);
  ring(R2, H1, H2);
  ring(R3 * 0.92, H2, H3 + 8);
  opTegel.push(t => {
    for (const q of los.get(t.k) || []) addSeg(q, t.k);
  });
}
/** voor de proefpagina */ export const vormen = { domtoren, stelling, wieken };
