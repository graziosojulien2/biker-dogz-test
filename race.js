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
G.RACE = { EVENTS, COST, TUNES, MAXLV, UPG, RMUL, budgetFor, racer, perf, timeOf, Match, bestPlacement };
if (typeof module !== 'undefined') module.exports = G.RACE;
})(typeof window !== 'undefined' ? window : globalThis);
