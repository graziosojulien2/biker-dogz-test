/* BIKER DOGZ — Course façon cartes de course : 5 épreuves, placement face à l'adversaire, budget d'équipe, niveaux de cartes */
(function (G) {
'use strict';
const EVENTS = [
  { id: 'drag', nm: 'Drag 400 m', w: { V: 0.6, P: 0.4 }, sf: 'Asphalte sec', base: 11.2, sc: 'strip', pth: 'straight', ic: ['sec', 'bitume'] },
  { id: 'dep', nm: 'Départ arrêté 0-100', w: { P: 0.5, V: 0.3, I: 0.2 }, sf: 'Asphalte sec', base: 3.6, sc: 'strip', pth: 'short', ic: ['sec', 'bitume'] },
  { id: 'col', nm: 'Col de montagne', w: { M: 0.5, P: 0.3, V: 0.2 }, sf: 'Lacets', base: 96, sc: 'mountain', pth: 'zigzag', ic: ['sec', 'bitume'] },
  { id: 'sla', nm: 'Slalom', w: { M: 0.6, I: 0.4 }, sf: 'Plots serrés', base: 28, sc: 'circuit', pth: 'wave', ic: ['sec', 'bitume'] },
  { id: 'ral', nm: 'Rallye terre', w: { D: 0.5, M: 0.3, P: 0.2 }, sf: 'Terre et gravier', base: 142, sc: 'dirt', pth: 'curvy', ic: ['sec', 'terre'] },
  { id: 'vil', nm: 'Ville sous la pluie', w: { I: 0.5, D: 0.3, M: 0.2 }, sf: 'Pavés mouillés', base: 74, sc: 'cityrain', pth: 'grid', ic: ['pluie', 'paves'] },
  { id: 'cir', nm: 'Circuit rapide', w: { V: 0.5, M: 0.3, I: 0.2 }, sf: 'Asphalte sec', base: 88, sc: 'circuit', pth: 'loop', ic: ['sec', 'bitume'] },
  { id: 'bas', nm: 'Baston de bitume', w: { P: 0.6, D: 0.4 }, sf: 'Coudes serrés', base: 52, sc: 'city', pth: 'grid', ic: ['sec', 'bitume'] },
  { id: 'nui', nm: 'Course de nuit', w: { I: 0.6, V: 0.4 }, sf: 'Phares allumés', base: 66, sc: 'night', pth: 'curvy', ic: ['nuit', 'bitume'] },
  { id: 'nei', nm: 'Col enneigé', w: { D: 0.4, M: 0.4, I: 0.2 }, sf: 'Neige', base: 118, sc: 'snow', pth: 'zigzag', ic: ['neige', 'neige2'] },
  { id: 'def', nm: 'Route défoncée', w: { D: 0.6, P: 0.2, M: 0.2 }, sf: 'Nids-de-poule', base: 61, sc: 'dirt', pth: 'bumpy', ic: ['sec', 'terre'] },
  { id: 'cot', nm: 'Côte au sprint', w: { P: 0.5, V: 0.5 }, sf: 'Montée raide', base: 24, sc: 'mountain', pth: 'rise', ic: ['sec', 'bitume'] },
];
const COST = { Commune: 3, Rare: 5, 'Épique': 8, 'Ultra Rare': 12, 'Légendaire': 18, 'Trophée': 20, Ultime: 25 };
const TUNES = {
  moteur: { nm: 'Moteur', d: '+4 Puissance, +4 Vitesse', s: { P: 4, V: 4 } },
  chassis: { nm: 'Châssis', d: '+4 Maîtrise, +4 Défense', s: { M: 4, D: 4 } },
  pilote: { nm: 'Pilote', d: '+4 Instinct, +2 Maîtrise, +2 Vitesse', s: { I: 4, M: 2, V: 2 } },
};
const MAXLV = 5;
const UPG = [null, null, { d: 1, p: 20 }, { d: 1, p: 50 }, { d: 2, p: 100 }, { d: 3, p: 200 }]; // pour atteindre le niveau 2..5
const RMUL = { Commune: 1, Rare: 2, 'Épique': 4, 'Ultra Rare': 8, 'Légendaire': 15, 'Trophée': 20, Ultime: 25 };
const budgetFor = lvl => 24 + 3 * (lvl - 1);
/* carte de course : stats de base + réglages */
function racer(c, tunes) {
  const r = { n: c.n, c, lv: 1 + (tunes || []).length, tunes: (tunes || []).slice(), P: c.P, V: c.V, D: c.D, I: c.I, M: c.M };
  for (const t of r.tunes) for (const k in TUNES[t].s) r[k] += TUNES[t].s[k];
  return r;
}
const perf = (r, ev) => { let s = 0; for (const k in ev.w) s += ev.w[k] * r[k]; return s; };
const timeOf = (score, ev) => ev.base * (1 - (score - 70) / 220);
function shuffle(a, rng) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => { for (const p of perms(a.slice(0, i).concat(a.slice(i + 1)))) out.push([x].concat(p)); }); return out; }
/* place une main sur les épreuves pour maximiser sa propre performance */
function bestPlacement(hand, evs, noise, rng) {
  let best = null, bv = -1e9;
  for (const p of perms(hand)) { let v = 0; p.forEach((r, i) => v += perf(r, evs[i]) + (noise ? (rng() - 0.5) * noise : 0)); if (v > bv) { bv = v; best = p; } }
  return best;
}
class Match {
  constructor(mine, theirs, opt = {}) {
    this.rng = opt.rng || Math.random; this.lvl = opt.lvl || 'run';
    this.evs = shuffle(EVENTS, this.rng).slice(0, 5);
    this.mine = mine; this.theirs = theirs;
    const noise = { balade: 40, run: 8, legende: 0 }[this.lvl];
    this.opp = this.lvl === 'balade' ? shuffle(theirs, this.rng) : bestPlacement(theirs, this.evs, noise, this.rng);
    this.slot = [null, null, null, null, null]; // indices dans mine
    this.res = [];
  }
  ready() { return this.slot.every(x => x !== null); }
  predict(i, r) { const a = perf(r, this.evs[i]), b = perf(this.opp[i], this.evs[i]); return a - b; }
  run() {
    this.res = this.evs.map((ev, i) => {
      const a = this.mine[this.slot[i]], b = this.opp[i];
      const sa = perf(a, ev) + (this.rng() - 0.5) * 2.4, sb = perf(b, ev) + (this.rng() - 0.5) * 2.4;
      const ta = timeOf(sa, ev), tb = timeOf(sb, ev);
      return { ev, a, b, sa, sb, ta, tb, w: ta <= tb ? 0 : 1, gap: Math.abs(ta - tb) };
    });
    this.wins = this.res.filter(r => r.w === 0).length; this.winner = this.wins >= 3 ? 0 : 1;
    return this.res;
  }
}

/* ---------- capacités en course : chaque capacité appartient à une famille d'effet ---------- */
const ABG = { A: [42,123,142,152,155], B: [9,12,17,43,44,45,53,64,67,73,86,89,97,102,110,146,162,165,188,189,197,198], C: [10,24,30,35,39,88,105,116,126,129,159,164,172], D: [4,7,15,18,47,68,81,85,108,130,170], F: [5,20,72,101,109,114,121,131,136,139,141,143,154,195], K: [0], L: [202], M: [1,3,27,32,36,37,40,52,57,60,62,77,80,83,94,98,100,103,106,107,111,115,117,118,120,135,140,147,149,160,163,168,174,175,178,180,186,192,194,200], P: [25,71,78,87,91,96,112,150,173], Q: [201], R: [6,8,22,23,26,28,31,33,41,48,50,51,56,58,63,65,70,74,75,79,82,90,122,124,125,127,128,132,137,138,144,145,148,157,161,169,176,179,182,187,190,191,193], T: [2,11,13,14,16,19,21,29,34,38,49,54,55,59,61,66,69,76,84,93,99,104,113,119,133,134,151,156,166,167,171,177,181,183,184,185,196,199], Y: [46,92,95,153,158] };
const ABF = {}; for (const k in ABG) for (const n of ABG[k]) ABF[n] = k;
const ABP = { Commune: 4, Rare: 6, 'Épique': 8, 'Ultra Rare': 10, 'Légendaire': 12, 'Trophée': 12, Ultime: 15, Hommage: 8 };
const FAMS = {
  T: { nm: 'Turbo', ic: '🔥', at: 0.5, d: p => `accélération de +${p} % à mi-course` },
  D: { nm: 'Départ canon', ic: '🚦', at: 0.06, d: p => `départ canon : +${p} % dès le feu vert` },
  F: { nm: 'Sprint final', ic: '🏁', at: 0.72, d: p => `sprint final de +${Math.round(p * 1.6)} % s'il est derrière` },
  R: { nm: 'Pression', ic: '🧲', at: 0.58, d: p => `ralentit l'adversaire de ${p} %` },
  B: { nm: 'Trajectoire', ic: '🛡️', at: 0.32, d: p => `immunisé contre les ralentissements, +${Math.round(p / 2)} % en virage` },
  M: { nm: 'Meute', ic: '🐺', at: 0.9, d: p => `+${Math.round(p / 2)} % pour les coéquipiers des manches suivantes` },
  C: { nm: 'Contre', ic: '↩️', at: 0, d: p => `renvoie les ralentissements et gagne +${Math.round(p * 0.6)} % quand l'adversaire déclenche sa capacité` },
  P: { nm: 'Post-combustion', ic: '♨️', at: 0.25, d: p => `3 petits boosts de +${Math.round(p * 0.4)} % répartis sur la course` },
  A: { nm: 'Coup de poker', ic: '🎲', at: 0.5, d: p => `boost au hasard : +${Math.round(p * 0.4)} % ou +${Math.round(p * 1.8)} %` },
  Y: { nm: 'Copie', ic: '🪞', at: 0, d: () => `copie la capacité de l'adversaire` },
  K: { nm: 'Domination totale', ic: '👑', at: 0.45, d: p => `reprend +${p} % chaque fois qu'il est dépassé (3 fois)` },
  Q: { nm: 'Règne des cinq', ic: '👑', at: 0.08, d: p => `immunisée contre tout ralentissement, +${p} % au départ et +5 % pour l'équipe` },
  L: { nm: 'Mémoire des 200', ic: '🏆', at: 0.5, d: p => `copie l'effet d'une Légendaire : +${p} % à mi-course` },
};
const abFam = c => ABF[c.n] || 'T';
const abPct = c => ABP[c.rar] || 6;
const abWin = c => 0.10 + Math.max(0, (c.M || 70) - 60) / 400;   // part de course couverte (Maîtrise)
const abText = c => { const f = FAMS[abFam(c)]; return `${f.ic} ${f.nm} — ${f.d(abPct(c))}`.replace(/%/g, '%'); };
/* liste des déclenchements d'une manche ; side : 0 = moi, 1 = adversaire */
function abPlan(a, b) {
  const ev = [];
  [a, b].forEach((x, k) => { const f = abFam(x.c);
    if (f === 'P') [0.25, 0.5, 0.75].forEach((at, i) => ev.push({ k, at, f, i }));
    else if (f === 'K') [0.45, 0.7, 0.88].forEach((at, i) => ev.push({ k, at, f, i }));
    else if (f !== 'C' && f !== 'Y') ev.push({ k, at: FAMS[f].at, f }); });
  return ev.sort((x, y) => x.at - y.at);
}
const hsh = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
/* applique un déclenchement : modifie times (secondes) ; renvoie ce qu'il faut afficher */
function abResolve(e, racers, times, st, evId) {
  const me = racers[e.k], op = racers[1 - e.k], fm = abFam(me.c), fo = abFam(op.c);
  const p = abPct(me.c) / 100, w = abWin(me.c), T0 = times[e.k];
  const out = []; const gain = (k, s, lbl, src = k) => { s = Math.max(0, s); times[k] = Math.max(0.5, times[k] - s); out.push({ k, s, lbl, src }); };
  const loss = (k, s, lbl, src) => { times[k] += s; out.push({ k, s: -s, lbl, src }); };
  const immune = fo === 'B' || fo === 'Q';
  let f = e.f; if (f === 'L') f = 'T';
  if (f === 'T') gain(e.k, T0 * w * p, 'Turbo');
  else if (f === 'D' || f === 'Q') gain(e.k, T0 * w * p, f === 'Q' ? 'Règne des cinq' : 'Départ canon');
  else if (f === 'F') { if (times[e.k] > times[1 - e.k]) gain(e.k, T0 * w * p * 1.6, 'Sprint final'); else out.push({ k: e.k, s: 0, lbl: 'En tête : pas besoin', src: e.k }); }
  else if (f === 'B') gain(e.k, T0 * w * p * 0.5, 'Trajectoire');
  else if (f === 'P') gain(e.k, T0 * w * p * 0.4, 'Post-combustion ' + (e.i + 1) + '/3');
  else if (f === 'A') { const big = hsh(me.c.n + ':' + evId) % 2 === 0; gain(e.k, T0 * w * p * (big ? 1.8 : 0.4), big ? 'Jackpot !' : 'Petit coup de pouce'); }
  else if (f === 'M') { st.meute[e.k] += abPct(me.c) / 2; out.push({ k: e.k, s: 0, lbl: 'Bonus pour les prochaines manches', src: e.k }); }
  else if (f === 'K') { if (times[e.k] > times[1 - e.k]) gain(e.k, T0 * w * p, 'Domination'); else out.push({ k: e.k, s: 0, lbl: '', src: e.k }); }
  else if (f === 'R') { const To = times[1 - e.k], s = To * w * p;
    if (fo === 'C') { loss(e.k, s, 'Ralentissement renvoyé', 1 - e.k); gain(1 - e.k, To * abWin(op.c) * abPct(op.c) / 100 * 0.6, 'Contre'); }
    else if (immune) out.push({ k: 1 - e.k, s: 0, lbl: 'Immunisé contre le ralentissement', src: 1 - e.k });
    else loss(1 - e.k, s, 'Adversaire ralenti', e.k); }
  /* réactions de l'adversaire : Contre (boost) et Copie (même effet) */
  if (e.f !== 'M' && out.some(o => o.k === e.k || o.s < 0)) {
    if (fo === 'C' && f !== 'R' && !st.cUsed[1 - e.k]) { st.cUsed[1 - e.k] = 1; gain(1 - e.k, times[1 - e.k] * abWin(op.c) * abPct(op.c) / 100 * 0.6, 'Contre'); }
    if (fo === 'Y' && !st.yUsed[1 - e.k] && f !== 'Y') { st.yUsed[1 - e.k] = 1; const To = times[1 - e.k], q = abPct(op.c) / 100, wo = abWin(op.c);
      if (f === 'R') { if (fm === 'B' || fm === 'Q') out.push({ k: e.k, s: 0, lbl: 'Immunisé contre le ralentissement', src: e.k }); else loss(e.k, times[e.k] * wo * q, 'Ralentissement copié', 1 - e.k); }
      else gain(1 - e.k, To * wo * q, 'Copie'); }
  }
  return out;
}
/* bonus de Meute reçu au départ d'une manche */
function meuteStart(racers, times, st) { const out = []; for (let k = 0; k < 2; k++) if (st.meute[k] > 0) { const s = times[k] * 0.10 * st.meute[k] / 100; times[k] = Math.max(0.5, times[k] - s); out.push({ k, s, lbl: 'Bonus de Meute des coéquipiers', src: -1 }); } return out; }
/* tout appliquer d'un coup (résultats sans animation) */
function abAll(racers, times, st, evId) { const log = meuteStart(racers, times, st); for (const e of abPlan(racers[0], racers[1])) log.push(...abResolve(e, racers, times, st, evId).map(o => Object.assign({ at: e.at }, o))); return log; }
const abState = () => ({ meute: [0, 0], cUsed: [0, 0], yUsed: [0, 0] });
G.RACE = { FAMS, abFam, abPct, abText, abPlan, abResolve, meuteStart, abAll, abState, EVENTS, COST, TUNES, MAXLV, UPG, RMUL, budgetFor, racer, perf, timeOf, Match, bestPlacement };
if (typeof module !== 'undefined') module.exports = G.RACE;
})(typeof window !== 'undefined' ? window : globalThis);
