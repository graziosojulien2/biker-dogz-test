/* BIKER DOGZ — moteur de combat (règles v1 + interprétations validées) */
(function (G) {
'use strict';
const RAR = ['Commune', 'Rare', 'Épique', 'Ultra Rare', 'Légendaire', 'Ultime'];
const STATS = ['P', 'V', 'D', 'I', 'M'];
const SN = { P: 'Puissance', V: 'Vitesse', D: 'Défense', I: 'Instinct', M: 'Maîtrise' };
const rnd = n => Math.floor(n + 0.5);           // arrondi, 0,5 vers le haut
const waitFor = M => M >= 90 ? 1 : M >= 80 ? 2 : 3;

class Battle {
  constructor(cardsById, teamA, teamB, opt = {}) {
    this.C = cardsById; this.rng = opt.rng || Math.random; this.quick = !!opt.quick; this.duel = !!opt.duel;
    this.turn = 0; this.log = []; this.ev = []; this.over = false; this.winner = null;
    this.maxTurns = opt.maxTurns || (opt.duel ? 30 : 20); this.uid = 0;
    this.maxHp = opt.arcade ? 50 : 100; this.arcade = !!opt.arcade; this.critBonus = opt.arcade ? 10 : 0;
    this.nitro = [0, 0]; this.aiNoise = opt.aiNoise == null ? 3 : opt.aiNoise; this.aiAb = opt.aiAb == null ? 1 : opt.aiAb;
    this.side = [teamA, teamB].map((ids, s) => {
      const fs = ids.map(id => this.mk(id, s));
      const n = this.duel ? 1 : this.quick ? fs.length : 3;
      return { track: fs.slice(0, n), bench: fs.slice(n), all: fs, lastBonus: null, tfx: [] };
    });
    this.queue = []; this.cur = null; this.needReplace = [];
  }
  mk(id, s) {
    const c = this.C[id];
    return { uid: ++this.uid, c, side: s, hp: this.maxHp, ko: false, cd: 0, fx: [], once: {}, flags: {},
      usedAbility: false, actedTurn: 0, basicTurn: 0, dmgTurn: 0, dmgPrev: 0, lastBasic: null, beat: null };
  }
  /* ---------- outils ---------- */
  roll(pct) { return pct > 0 && Math.floor(this.rng() * 100) + 1 <= pct; }
  say(txt, k) { this.log.push({ t: this.turn, txt, k: k || '' }); }
  emit(f, type, val) { this.ev.push({ uid: f.uid, type, val }); }
  foe(s) { return 1 - s; }
  live(s) { return this.side[s].track.filter(f => !f.ko); }
  mates(s) { return this.duel ? this.side[s].all.filter(x => !x.ko) : this.live(s); }
  allies(f) { return this.mates(f.side).filter(x => x !== f); }
  adv(a, t) { return this.arcade && a && t && a.c.cl && t.c.cl && (a.c.cl % 5) + 1 === t.c.cl; }
  enemies(f) { return this.live(this.foe(f.side)); }
  fxOf(f, k) { return f.fx.find(x => x.k === k && !x.delay); }
  fxAll(f, k) { return f.fx.filter(x => x.k === k && !x.delay); }
  base(f, k) {
    const sw = this.fxOf(f, 'swapVI');
    if (sw && k === 'V') return f.c.I; if (sw && k === 'I') return f.c.V;
    const set = this.fxOf(f, 'set' + k); if (set) return set.v;
    return f.c[k];
  }
  stat(f, k) {
    const b = this.base(f, k); let v = b;
    const noSlow = this.fxOf(f, 'noSlow'), noDefB = this.fxOf(f, 'noDefBonus');
    for (const x of f.fx) {
      if (x.k !== 'stat' || x.s !== k || x.delay) continue;
      let d = x.pct ? rnd(b * x.pct / 100) : x.v;
      if (d < 0 && k === 'V' && noSlow) continue;
      if (d > 0 && k === 'D' && noDefB) continue;
      v += d;
    }
    const riot = this.fxOf(f, 'riot'); if (riot && k === 'P') v += riot.v;
    const cor = this.fxOf(f, 'corsair'); if (cor && k === 'D') v += cor.v;
    if (k === 'V' && this.fxOf(f, 'tilda') && !this._tg) { this._tg = 1; const m = Math.max(0, ...this.enemies(f).map(e => this.stat(e, 'V'))); this._tg = 0; if (m > v) v = m; }
    return Math.max(1, v);
  }
  heal(f, n, why) {
    if (f.ko || n <= 0) return 0;
    if (this.fxOf(f, 'noHeal')) { this.say(`${f.c.name} ne peut pas récupérer de PV.`); return 0; }
    const h = Math.min(this.maxHp - f.hp, rnd(n)); if (h <= 0) return 0;
    f.hp += h; this.emit(f, 'heal', h); this.say(`${f.c.name} récupère ${h} PV${why ? ' (' + why + ')' : ''}.`, 'heal'); return h;
  }
  /* ---------- effets ---------- */
  addFx(t, x, src) {
    // x: {k, s?, v?, pct?, t, delay?, neg?, id, lbl}
    if (t.ko) return false;
    const isStat = x.k === 'stat';
    let pos = isStat && ((x.pct || x.v) > 0), flip = false;
    if (isStat && pos) {
      const vx = t.fx.find(y => y.k === 'vortex');
      if (vx) { t.fx.splice(t.fx.indexOf(vx), 1); x = Object.assign({}, x, { v: x.v ? -x.v : undefined, pct: x.pct ? -x.pct : undefined, neg: true }); flip = true;
        this.say(`Défaut de fabrication : le bonus de ${t.c.name} devient un malus !`, 'bad'); }
      else {
        const tq = t.fx.find(y => y.k === 'cancelBonus');
        if (tq) { t.fx.splice(t.fx.indexOf(tq), 1); this.say(`Feinte du Saloon : le bonus de ${t.c.name} est annulé.`, 'bad'); return false; }
      }
    }
    if (x.neg) {
      const rb = t.fx.find(y => y.k === 'rebel');
      if (rb) { t.fx.splice(t.fx.indexOf(rb), 1); this.say(`Sans Maître : ${t.c.name} annule l'effet négatif.`, 'good'); return false; }
      if (isStat && this.fxOf(t, 'dorian')) { this.say(`Équilibre d'Appui : ${t.c.name} est immunisé.`, 'good'); return false; }
      if (src && src.side !== t.side && this.fxOf(t, 'jugg')) { this.say(`Défi du Destin : ${src.c.name} subit 11 dégâts.`, 'bad'); this.damage(t, src, 11, { fixed: true }); }
      for (const r of this.allies(t)) { const rx = this.fxOf(r, 'riot'); if (rx && rx.v < 20) { rx.v = Math.min(20, rx.v + 5); this.say(`Dérapage Contrôlé : ${r.c.name} gagne 5 de Puissance.`, 'good'); } }
    }
    if (x.id) { const old = t.fx.findIndex(y => y.id === x.id); if (old >= 0) t.fx.splice(old, 1); }
    t.fx.push(Object.assign({}, x));
    if (isStat && pos && !flip) this.side[t.side].lastBonus = { s: x.s, v: x.v, pct: x.pct, lbl: x.lbl };
    this.emit(t, 'fx', x.lbl || '');
    return true;
  }
  statFx(t, s, amt, turns, src, o = {}) {
    const pct = o.pct; const neg = amt < 0;
    return this.addFx(t, { k: 'stat', s, v: pct ? undefined : amt, pct: pct ? amt : undefined, t: turns, delay: o.delay || 0, neg,
      id: o.id ? o.id + ':' + s + ':' + (src ? src.uid : 0) : undefined, lbl: `${amt > 0 ? '+' : ''}${amt}${pct ? ' %' : ''} ${SN[s]}` }, src);
  }
  /* ---------- dégâts ---------- */
  damage(src, t, amt, o = {}) {
    if (!t || t.ko) return 0;
    let d = amt;
    const pierce = !!o.pierce, clive = o.basic && src && this.fxOf(src, 'clive');
    if (o.direct && !pierce) {
      const dec = this.side[t.side].tfx.find(x => x.k === 'decoy' && x.t > 0);
      if (dec && t.uid !== dec.owner) {
        const mates = this.live(t.side).filter(x => x.uid !== dec.owner);
        const low = Math.min(...mates.map(x => x.hp));
        if (t.hp === low) { this.side[t.side].tfx.splice(this.side[t.side].tfx.indexOf(dec), 1);
          this.say(`Leurre d'Acier : le leurre absorbe l'attaque visant ${t.c.name}.`, 'good'); this.emit(t, 'miss', 'Leurre'); return 0; }
      }
      const g = this.fxOf(t, 'guard');
      if (g) { const ti = this.live(t.side).find(x => x.uid === g.src);
        if (ti && ti !== t) { const part = rnd(d * 0.3); if (part > 0) { d -= part; this.say(`Garde Croisée : ${ti.c.name} encaisse ${part} dégâts à la place de ${t.c.name}.`); this.damage(src, ti, part, { fixed: true }); } } }
    }
    let riposte = 0;
    if (!pierce && !clive) {
      if (o.basic) {
        const bi = this.fxOf(t, 'bianca');
        if (bi && bi.used !== this.turn) { bi.used = this.turn; this.say(`Garde Haute : ${t.c.name} n'encaisse rien.`, 'good'); this.emit(t, 'miss', '0'); return 0; }
        if (this.fxOf(t, 'raptor')) d *= 0.8;
        for (const x of this.fxAll(t, 'basil')) d -= 3;
      }
      if (this.fxOf(t, 'dakota')) d *= 0.95;
      if (o.direct || o.zone) { const va = t.fx.find(x => x.k === 'vandal'); if (va) { t.fx.splice(t.fx.indexOf(va), 1); d *= 0.82; this.say(`Film Lubrifiant : dégâts réduits de 18 %.`, 'good'); } }
      const wall = t.fx.find(x => x.k === 'wall');
      if (wall) { t.fx.splice(t.fx.indexOf(wall), 1); d -= 20; riposte = 10; this.say(`Mur de Garde : ${t.c.name} réduit les dégâts de 20.`, 'good'); }
      if (this.fxOf(t, 'pippa') && (o.direct || o.zone || o.basic)) d = Math.min(d, 15);
    }
    d = Math.max(0, rnd(d));
    t.hp = Math.max(0, t.hp - d); t.dmgTurn += d;
    if (this.arcade && d > 0) { if (src && src.side !== t.side) this.nitro[src.side] = Math.min(100, this.nitro[src.side] + 9); this.nitro[t.side] = Math.min(100, this.nitro[t.side] + 5); }
    if (d > 0) { this.emit(t, o.crit ? 'crit' : 'dmg', d); }
    if (d > 0) for (const is of this.allies(t)) if (this.fxOf(is, 'isolde')) this.heal(is, 2, "Lien de Meute");
    if (o.basic && this.fxOf(t, 'fergus')) { t.flags.fergus = (t.flags.fergus || 0) + 12; }
    const noCounter = this.fxOf(t, 'noCounter');
    if (src && !src.ko && src !== t && !noCounter && !pierce && t.hp > 0) {
      const rf = this.fxOf(t, 'reflect');
      if (rf && o.direct && d > 0) { const r = rnd(d * 0.2); if (r > 0) { this.say(`Miroir d'Acier : ${t.c.name} renvoie ${r} dégât${r > 1 ? 's' : ''} à ${src.c.name}.`); this.damage(t, src, r, { fixed: true }); } }
      if (riposte) { this.say(`Riposte : ${src.c.name} subit 10 dégâts.`); this.damage(t, src, 10, { fixed: true }); }
    }
    if (!t.once.ghost && t.c.n === 5 && t.hp > 0 && t.hp < this.maxHp / 2) {
      t.once.ghost = 1; this.say(`Ombre du Clan : Ghost se déchaîne !`, 'ab');
      this.statFx(t, 'P', 15, 2, t, { id: 'ghost' }); this.statFx(t, 'V', 10, 2, t, { id: 'ghost' });
    }
    if (t.hp <= 0) this.ko(t, src);
    return d;
  }
  ko(t, src) {
    if (t.c.n === 20 && !t.once.phoenix) {
      t.once.phoenix = 1; t.hp = rnd(this.maxHp / 2); t.fx = t.fx.filter(x => !x.neg);
      this.say(`Résurrection : Phoenix se relève avec ${t.hp} PV !`, 'ab'); this.emit(t, 'heal', t.hp);
      this.statFx(t, 'P', 10, 2, t, { id: 'phoenix' }); return;
    }
    t.ko = true; t.fx = []; this.emit(t, 'ko', 0); this.say(`${t.c.name} est K.-O. !`, 'ko');
    for (const r of this.mates(t.side)) { const x = this.fxOf(r, 'rumble'); if (x && src && !src.ko && src.side !== t.side) {
      r.fx.splice(r.fx.indexOf(x), 1); this.say(`Vengeance du Bitume : ${r.c.name} frappe ${src.c.name} (21 dégâts).`, 'ab'); this.damage(r, src, 21, { fixed: true }); } }
    if (src && !src.ko && src.side !== t.side) for (const a of this.mates(src.side)) if (a !== src && this.fxOf(a, 'ares')) this.heal(src, 14, 'Loi du Plus Fort');
    this.check();
  }
  check() {
    if (this.over) return;
    const dead = s => this.side[s].all.every(f => f.ko);
    const d0 = dead(0), d1 = dead(1);
    if (d0 || d1) { this.over = true; this.winner = d0 && d1 ? -1 : d0 ? 1 : 0; this.say(this.winner === 0 ? 'Victoire !' : this.winner === 1 ? 'Défaite…' : 'Match nul.', 'end'); }
  }
  /* ---------- attaque de base ---------- */
  basicDmg(a, t, mult = 1) {
    const out = this.fxOf(a, 'outlaw');
    const D = this.stat(t, 'D') * (out ? 0.7 : 1);
    let d = Math.max(5, rnd(10 + (this.stat(a, 'P') - D) / 5));
    let pct = 0; for (const x of this.fxAll(a, 'basicPct')) pct += x.v;
    return d * (1 + pct / 100) * mult * (this.adv(a, t) ? 1.25 : 1);
  }
  critChance(a) {
    let c = rnd((this.stat(a, 'I') - 60) / 2) + this.critBonus;
    const mv = this.fxOf(a, 'maverick'); if (mv && this.allies(a).length === 0) c += 8;
    if (this.fxOf(a, 'halfCrit')) c = c / 2;
    return Math.max(0, c);
  }
  attackRoll(a, t) {
    const hv = this.fxOf(a, 'havoc'); if (hv && this.roll(25)) { this.say(`Brume d'Asphalte : ${a.c.name} rate son attaque.`); this.emit(t, 'miss', 'Raté'); return false; }
    const dg = this.fxOf(t, 'dodge'); if (dg && this.roll(dg.v)) { this.say(`${t.c.name} esquive !`, 'good'); this.emit(t, 'miss', 'Esquive'); return false; }
    return true;
  }
  basic(a, t, o = {}) {
    // conversions de zone (Talon, Raze)
    const noZone = this.fxOf(a, 'noZone');
    const tal = a.fx.find(x => x.k === 'talon');
    if (tal && !noZone && !o.extra) { a.fx.splice(a.fx.indexOf(tal), 1); this.say(`Piège à Sable : ${a.c.name} touche tous les adversaires.`, 'ab');
      for (const e of this.enemies(a)) this.damage(a, e, 8, { zone: true }); this.afterBasic(a, t); return; }
    const rz = a.fx.find(x => x.k === 'raze');
    if (rz && !noZone && !o.extra) { const low = this.enemies(a).filter(e => e.hp < this.maxHp * 0.4);
      if (low.length) { a.fx.splice(a.fx.indexOf(rz), 1); this.say(`Virage Serré : ${a.c.name} frappe tous les adversaires affaiblis.`, 'ab');
        for (const e of low) this.damage(a, e, 10, { zone: true }); this.afterBasic(a, t); return; } }
    this.say(`${a.c.name} attaque ${t.c.name}.`);
    if (!o.pierce && !this.attackRoll(a, t)) { this.afterBasic(a, t, true); return; }
    let d = this.basicDmg(a, t, o.mult || 1);
    if (a.flags.turbo) { a.flags.turbo = 0; d *= 2; this.say('Turbo Nitro : dégâts doublés !', 'ab'); }
    const crit = this.roll(this.critChance(a)); if (crit) { d *= 1.5; this.say('Coup critique !', 'crit'); }
    if (this.adv(a, t)) { this.say('Avantage de clan : +25 % !', 'ab'); this.emit(a, 'ab', 'AVANTAGE'); }
    d = rnd(d);
    let flat = 0;
    if (this.fxOf(a, 'seraph') && t.usedAbility) flat += 8;
    const ce = this.fxOf(a, 'cesare'); if (ce) flat += Math.min(15, 5 * this.allies(a).length);
    const pk = this.fxOf(a, 'puck'); if (pk && a.basicTurn !== this.turn) flat += 9;
    if (a.flags.fergus) { flat += a.flags.fergus; a.flags.fergus = 0; }
    if (a.flags.kingsley) { flat += 20; a.flags.kingsley = 0; this.say('À l\'Unisson : +20 dégâts !', 'ab'); }
    if (a.c.n === 85 && a.beat && a.beat.turn === this.turn - 1 && a.beat.uid === t.uid) { flat += 18; a.beat = null; this.say('Ligne de Départ : +18 dégâts !', 'ab'); }
    else if (a.c.n === 85) a.beat = { turn: this.turn, uid: t.uid };
    const jt = a.fx.find(x => x.k === 'jett'); if (jt) { a.fx.splice(a.fx.indexOf(jt), 1); if (this.roll(30)) { flat += 16; this.say('Fer Chanceux : +16 dégâts !', 'ab'); } }
    flat += this.markBonus(a, t);
    const dealt = this.damage(a, t, d + flat, { basic: true, direct: true, crit, pierce: o.pierce });
    if (dealt > 0) {
      const pr = this.fxOf(a, 'prudence'); if (pr) this.heal(a, dealt / 2, 'Dernier Rempart');
      if (this.fxOf(a, 'kobalt')) this.heal(a, 4, 'Réglage Fin');
      this.corsair(a);
    }
    const ds = this.fxOf(a, 'dash'); if (ds && !noZone) { const o2 = this.enemies(a).filter(e => e !== t); if (o2.length) { const e = o2[Math.floor(this.rng() * o2.length)]; this.say(`Course de Fond : ${e.c.name} subit 5 dégâts.`); this.damage(a, e, 5, { zone: true }); this.corsair(a); } }
    this.afterBasic(a, t);
  }
  afterBasic(a, t) {
    a.basicTurn = this.turn; a.lastBasic = t ? t.uid : null;
    const ps = this.fxOf(a, 'poison'); if (ps && !a.ko) { this.say(`Sceau de Carbone : ${a.c.name} perd 4 PV.`, 'bad'); this.damage(null, a, 4, { fixed: true }); }
  }
  corsair(a) { const c = this.fxOf(a, 'corsairOn'); if (c) { const x = a.fx.find(y => y.k === 'corsair'); if (x && x.v < 12) x.v = Math.min(12, x.v + 3); } }
  markBonus(a, t) {
    const m = t.fx.find(x => x.k === 'mark' && x.n > 0);
    if (m && a.side === m.side && a.uid !== m.src) { m.n--; if (m.n <= 0) t.fx.splice(t.fx.indexOf(m), 1); return 6; }
    return 0;
  }
  /* dégâts fixes d'une capacité sur une cible */
  abHit(a, t, n, o = {}) {
    if (!t || t.ko) return 0;
    if (!o.zone && !this.attackRoll(a, t)) return 0;
    let d = n * (this.adv(a, t) ? 1.25 : 1); const lim = a.fx.find(x => x.k === 'limiter');
    if (lim && !o.noLim) d *= 0.7;
    d += this.markBonus(a, t);
    const r = this.damage(a, t, d, { direct: !o.zone, zone: !!o.zone, pierce: o.pierce });
    if (r > 0) this.corsair(a);
    return r;
  }
  /* ---------- tour ---------- */
  order() {
    const all = [0, 1].flatMap(s => this.live(s));
    const k = all.map(f => ({ f, v: this.stat(f, 'V'), i: this.stat(f, 'I'), r: this.rng() }));
    k.sort((x, y) => y.v - x.v || y.i - x.i || y.r - x.r);
    const q = k.map(x => x.f);
    for (const f of q.slice()) if (f.flags.push) { f.flags.push = 0; const i = q.indexOf(f); if (i < q.length - 1) { q.splice(i, 1); q.splice(i + 1, 0, f); } }
    return q;
  }
  startTurn() {
    this.turn++; this.say(`— Tour ${this.turn} —`, 'turn');
    for (const s of [0, 1]) for (const f of this.side[s].all) { f.dmgPrev = f.dmgTurn; f.dmgTurn = 0; }
    this.queue = this.order();
  }
  /* renvoie le prochain pilote qui doit agir, ou null si le tour est fini */
  next() {
    while (this.queue.length && !this.over) {
      const f = this.queue.shift();
      if (f.ko || !this.side[f.side].track.includes(f)) continue;
      const rg = this.fxOf(f, 'regen'); if (rg) this.heal(f, 3, 'Seconde Chance');
      const st = f.fx.find(x => x.k === 'stun');
      if (st) { f.fx.splice(f.fx.indexOf(st), 1); this.say(`${f.c.name} est étourdi et perd son action.`, 'bad'); this.emit(f, 'miss', 'Étourdi'); this.endAction(f, false); continue; }
      this.cur = f; return f;
    }
    this.cur = null; return null;
  }
  /* options légales pour le pilote f */
  legalTargets(f) {
    let es = this.enemies(f);
    const tt = f.fx.find(x => x.k === 'taunt'); if (tt) { const d = es.find(e => e.uid === tt.src); if (d) es = [d]; }
    return es;
  }
  basicTargets(f) {
    let es = this.legalTargets(f);
    const bar = this.side[this.foe(f.side)].tfx.find(x => x.k === 'barnaby' && x.t > 0);
    if (bar && f.lastBasic && es.length > 1) es = es.filter(e => e.uid !== f.lastBasic);
    return es;
  }
  canBasic(f) { return !f.fx.some(x => x.k === 'noBasic'); }
  abilityState(f) {
    const ab = AB[f.c.n];
    if (!ab || ab.passive) return { ok: false, why: 'Capacité à déclenchement automatique' };
    if (ab.once && f.once.ab) return { ok: false, why: 'Déjà utilisée pendant ce combat' };
    if (f.cd > 0) return { ok: false, why: `Recharge : ${f.cd} tour${f.cd > 1 ? 's' : ''}` };
    if (this.fxOf(f, 'silence')) return { ok: false, why: 'Silence Radio' };
    if (ab.zone && this.fxOf(f, 'noZone')) return { ok: false, why: 'Zone Interdite' };
    if (ab.can) { const w = ab.can(this, f); if (w !== true) return { ok: false, why: w }; }
    return { ok: true };
  }
  abilityTargets(f) {
    const ab = AB[f.c.n]; if (!ab) return [];
    if (ab.tg === 'enemy') return this.legalTargets(f);
    if (ab.tg === 'ally' || ab.tg === 'ally+enemy') return this.allies(f);
    return [];
  }
  /* exécute l'action choisie : {type:'basic'|'ability'|'pass', t, t2} */
  act(f, a) {
    if (this.over) return;
    f.actedTurn = this.turn;
    const t = a.t ? this.find(a.t) : null, t2 = a.t2 ? this.find(a.t2) : null;
    let attacked = false;
    if (a.nitro) this.useNitro(f, a.nitro);
    if (a.type === 'swap') { this.swap(f, a.b || 0); this.endAction(f, false); return; }
    if (a.type === 'basic' && t) {
      const tt = f.fx.find(x => x.k === 'taunt'); if (tt) f.fx.splice(f.fx.indexOf(tt), 1);
      this.basic(f, t); attacked = true;
    } else if (a.type === 'ability') {
      const ab = AB[f.c.n];
      this.say(`${f.c.name} utilise ${f.c.ab} !`, 'ab'); this.emit(f, 'ab', f.c.ab);
      if (ab.tg === 'enemy') { const tt = f.fx.find(x => x.k === 'taunt'); if (tt) f.fx.splice(f.fx.indexOf(tt), 1); }
      f.usedAbility = true;
      if (ab.once) f.once.ab = 1;
      f.cd = (ab.cd || waitFor(this.stat(f, 'M'))) + 1;
      ab.run(this, f, t, t2);
      attacked = !!ab.attack;
      if (!f.ko) { const ty = this.fxOf(f, 'tire'); if (ty) { this.say(`Pneu Crevé : ${f.c.name} subit 9 dégâts.`, 'bad'); this.damage(null, f, 9, { fixed: true }); } }
    } else { this.say(`${f.c.name} passe son tour.`); }
    this.endAction(f, attacked);
    // Ordre du Patron : les alliés jouent juste après Imperator
    if (!f.ko && this.fxOf(f, 'imperator')) {
      const mates = this.queue.filter(x => x.side === f.side);
      if (mates.length) { this.queue = mates.concat(this.queue.filter(x => x.side !== f.side)); this.say('Ordre du Patron : les alliés enchaînent !', 'ab'); }
    }
  }
  canNitro(s) { return this.arcade && this.nitro[s] >= 100; }
  useNitro(f, kind) {
    if (!this.canNitro(f.side)) return; this.nitro[f.side] = 0;
    if (kind === 'reload') { f.cd = 0; this.say(`Nitro : la capacité de ${f.c.name} est rechargée !`, 'ab'); }
    else { f.flags.turbo = 1; this.say(`Nitro : ${f.c.name} passe en Turbo !`, 'ab'); }
    this.emit(f, 'ab', 'NITRO');
  }
  canSwap(f) { return this.arcade && !this.quick && this.side[f.side].bench.some(x => !x.ko); }
  swap(f, bi) {
    const S = this.side[f.side]; const nf = S.bench[bi]; if (!nf) return;
    const i = S.track.indexOf(f); S.bench.splice(bi, 1, f); S.track[i] = nf;
    f.fx = f.fx.filter(x => !x.neg); nf.actedTurn = this.turn;
    this.say(`${f.c.name} rentre au stand, ${nf.c.name} entre en piste.`, 'in');
  }
  endAction(f, attacked) {
    if (f.ko) return;
    for (const k of ['noBasic', 'noZone']) { const i = f.fx.findIndex(x => x.k === k); if (i >= 0) f.fx.splice(i, 1); }
    if (f.c.n === 43 && !attacked) this.heal(f, this.maxHp * 0.11, 'Temps Mort');
    this.check();
  }
  find(uid) { for (const s of [0, 1]) for (const f of this.side[s].all) if (f.uid === uid) return f; return null; }
  endTurn() {
    if (this.over) return;
    // Kingsley
    for (const s of [0, 1]) for (const k of this.live(s)) if (this.fxOf(k, 'kingsley')) {
      const al = this.allies(k); if (al.length && al.every(x => x.basicTurn === this.turn)) k.flags.kingsley = 1;
    }
    for (const s of [0, 1]) for (const f of this.side[s].all) {
      if (f.ko) continue;
      for (const x of f.fx.slice()) if (x.k === 'dot' && !x.delay && !f.ko) { this.say(`Flamme sauvage : ${f.c.name} subit ${x.v} dégâts.`, 'bad'); this.damage(null, f, x.v, { fixed: true }); }
    }
    for (const s of [0, 1]) {
      for (const f of this.side[s].all) {
        if (f.cd > 0) f.cd--;
        f.fx = f.fx.filter(x => { if (x.t === Infinity) return true; if (x.delay) { x.delay--; return true; } x.t--; return x.t > 0; });
      }
      this.side[s].tfx = this.side[s].tfx.filter(x => --x.t > 0);
    }
    this.check(); if (this.over) return;
    // remplacements
    this.needReplace = [];
    for (const s of [0, 1]) {
      const S = this.side[s];
      S.track.forEach((f, i) => { if (f.ko && S.bench.length) {
        if (s === 0 && S.bench.length > 1 && !this.autoPlayer) this.needReplace.push(i);
        else this.replace(s, i, s === 1 ? this.aiBench(s) : 0);
      } });
    }
    if (this.turn >= this.maxTurns && !this.over) {
      const tot = s => this.side[s].all.reduce((a, f) => a + (f.ko ? 0 : f.hp), 0);
      const a = tot(0), b = tot(1); this.over = true; this.winner = a > b ? 0 : b > a ? 1 : -1;
      this.say(`Fin des 20 tours : ${a} PV contre ${b} PV.`, 'end'); this.say(this.winner === 0 ? 'Victoire aux points !' : this.winner === 1 ? 'Défaite aux points…' : 'Match nul.', 'end');
    }
  }
  replace(s, slot, bi) {
    const S = this.side[s]; const nf = S.bench.splice(bi, 1)[0]; if (!nf) return;
    S.track[slot] = nf; this.say(`${nf.c.name} entre en piste.`, 'in');
    this.needReplace = this.needReplace.filter(x => x !== slot);
  }
  aiBench(s) { const b = this.side[s].bench; let bi = 0; b.forEach((f, i) => { if (tot(f.c) > tot(b[bi].c)) bi = i; }); return bi; }
  /* ---------- IA ---------- */
  aiChoose(f) {
    const opts = [];
    if (this.canBasic(f)) for (const t of this.basicTargets(f)) {
      const d = this.basicDmg(f, t); let s = d + (d >= t.hp ? 40 : 0) + (100 - t.hp) * 0.1;
      opts.push({ s, a: { type: 'basic', t: t.uid } });
    }
    const st = this.abilityState(f);
    if (st.ok && this.rng() < this.aiAb) { const ab = AB[f.c.n]; const r = ab.ai ? ab.ai(this, f) : null;
      if (r && r.s > 0) opts.push({ s: r.s + (ab.attack ? 0 : 7), a: { type: 'ability', t: r.t && r.t.uid, t2: r.t2 && r.t2.uid } }); }
    // Nitro : recharger une bonne capacité, sinon Turbo
    if (this.canNitro(f.side) && !st.ok && f.cd > 0 && AB[f.c.n] && !AB[f.c.n].passive && !(AB[f.c.n].once && f.once.ab)) {
      const sv = f.cd; f.cd = 0; const ab = AB[f.c.n]; const r = this.abilityState(f).ok && ab.ai ? ab.ai(this, f) : null; f.cd = sv;
      if (r && r.s > 14) return { type: 'ability', t: r.t && r.t.uid, t2: r.t2 && r.t2.uid, nitro: 'reload' };
    }
    if (!opts.length) return { type: 'pass' };
    for (const o of opts) o.s += this.rng() * this.aiNoise;
    opts.sort((x, y) => y.s - x.s); const best = opts[0].a;
    if (best.type === 'basic' && this.canNitro(f.side)) best.nitro = 'turbo';
    return best;
  }
}
const tot = c => c.P + c.V + c.D + c.I + c.M;

/* ---------- aides IA ---------- */
const low = (b, a) => b.legalTargets(a).slice().sort((x, y) => x.hp - y.hp)[0];
const strong = (b, a) => b.legalTargets(a).slice().sort((x, y) => b.stat(y, 'P') - b.stat(x, 'P') || x.hp - y.hp)[0];
const fast = (b, a) => b.legalTargets(a).slice().sort((x, y) => b.stat(y, 'V') - b.stat(x, 'V'))[0];
const weakAlly = (b, a) => b.allies(a).slice().sort((x, y) => x.hp - y.hp)[0];
const killB = (n, t) => t && n >= t.hp ? 40 : 0;
const dmgAI = (n, pick = low) => (b, a) => { const t = pick(b, a); if (!t) return null; return { s: n + killB(n, t) + (100 - t.hp) * 0.12, t }; };
const has = (f, k) => f.fx.some(x => x.k === k);
const selfAI = (k, s) => (b, a) => has(a, k) ? null : { s };
const S = (b, t, s, v, n, src, o) => b.statFx(t, s, v, n, src, o);
const N = 1; // décalage : un bonus offensif qu'un pilote se donne compte à partir de son prochain tour

/* ---------- les 101 capacités ---------- */
const AB = {
  0: { tg: 'none', once: 1, run(b, a) {
      const copies = b.allies(a).filter(x => { const k = AB[x.c.n]; return k && !k.passive && x.c.n !== 0 && (!k.can || k.can(b, a) === true); });
      if (!copies.length) b.say('Aucune capacité à copier.');
      for (const x of copies) { const k = AB[x.c.n]; const r = k.ai ? k.ai(b, a) : null;
        let t = r && r.t, t2 = r && r.t2;
        if (!t && k.tg === 'enemy') t = low(b, a); if (!t && (k.tg === 'ally' || k.tg === 'ally+enemy')) t = weakAlly(b, a);
        if ((k.tg === 'enemy' || k.tg === 'ally' || k.tg === 'ally+enemy') && !t) continue;
        b.say(`The King copie ${x.c.ab} de ${x.c.name}.`, 'ab'); k.run(b, a, t, t2 || low(b, a)); if (b.over || a.ko) break; } },
    ai: (b, a) => { const n = b.allies(a).length; return n >= 2 ? { s: 30 + n * 5 } : null; } },
  1: { tg: 'none', run(b, a) { for (const x of b.allies(a)) if (x.c.race === 'Bull Terrier') S(b, x, 'P', 15, 2, a, { id: 'ind' }); },
    ai: (b, a) => { const n = b.allies(a).filter(x => x.c.race === 'Bull Terrier' && !x.fx.some(y => y.id && y.id.startsWith('ind'))).length; return n ? { s: 8 + 6 * n } : null; } },
  2: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 12) > 0 && !t.ko) b.addFx(t, { k: 'dot', v: 6, t: 2, delay: 1, neg: 1, id: 'blaze' + a.uid, lbl: 'Brûlure' }, a); }, ai: dmgAI(22) },
  3: { tg: 'none', run(b, a) { for (const x of b.allies(a)) { S(b, x, 'D', 10, 1, a, { id: 'dak' }); b.addFx(x, { k: 'dakota', t: 1, id: 'dak' + x.uid, lbl: '−5 % dégâts' }, a); } },
    ai: (b, a) => b.allies(a).length ? { s: 9 + 3 * b.allies(a).length } : null },
  4: { tg: 'none', run(b, a) { S(b, a, 'V', 25, 2, a, { pct: 1, id: 'rid', delay: N }); }, ai: selfAI('stat', 9) },
  5: { passive: 1 },
  6: { tg: 'enemy', run(b, a, t) { S(b, t, 'P', -25, 2, a, { pct: 1, id: 'vix' }); }, ai: (b, a) => ({ s: 16, t: strong(b, a) }) },
  7: { tg: 'none', run(b, a) { S(b, a, 'V', 20, 2, a, { pct: 1, id: 'rck', delay: N }); b.addFx(a, { k: 'dodge', v: 20, t: 2, id: 'rckd', lbl: 'Esquive 20 %' }, a); }, ai: selfAI('dodge', 12) },
  8: { tg: 'enemy', run(b, a, t) {
      const bon = t.fx.filter(x => x.k === 'stat' && ((x.v || x.pct) > 0)).pop();
      if (bon) { t.fx.splice(t.fx.indexOf(bon), 1); b.say(`Le bonus de ${t.c.name} est annulé.`); } else b.addFx(t, { k: 'cancelBonus', t: Infinity, neg: 0, lbl: 'Bonus annulé' }, a);
      S(b, a, 'M', 12, 1, a, { id: 'teq' }); },
    ai: (b, a) => { const t = b.legalTargets(a).find(x => x.fx.some(y => y.k === 'stat' && (y.v || y.pct) > 0)); return t ? { s: 15, t } : { s: 5, t: strong(b, a) }; } },
  9: { tg: 'none', run(b, a) { a.fx = a.fx.filter(x => !(x.k === 'stat' && x.s === 'V' && (x.v || x.pct) < 0)); b.addFx(a, { k: 'noSlow', t: 2, id: 'spr', lbl: 'Ignore les ralentissements' }, a); },
    ai: (b, a) => a.fx.some(x => x.k === 'stat' && x.s === 'V' && (x.v || x.pct) < 0) ? { s: 14 } : null },
  10: { tg: 'none', cd: 2, run(b, a) { b.addFx(a, { k: 'wall', t: Infinity, id: 'wall', lbl: 'Mur de Garde' }, a); }, ai: selfAI('wall', 13) },
  11: { tg: 'none', can: (b, a) => b.allies(a).length === 0 ? true : 'Seulement s\'il est le dernier en piste',
    run(b, a) { b.addFx(a, { k: 'maverick', t: 3, delay: N, id: 'mav', lbl: '+8 % critique' }, a); }, ai: selfAI('maverick', 11) },
  12: { tg: 'none', run(b, a) { b.heal(a, b.maxHp * 0.15); const n = a.fx.find(x => x.neg); if (n) { a.fx.splice(a.fx.indexOf(n), 1); b.say(`${a.c.name} retire un effet négatif.`); } },
    ai: (b, a) => ({ s: Math.min(15, 100 - a.hp) * 0.9 + (a.fx.some(x => x.neg) ? 8 : 0) }) },
  13: { tg: 'enemy', attack: 1, run(b, a, t) { const bt = b.allies(a).some(x => x.c.race === 'Bull Terrier'); b.abHit(a, t, bt ? 26 : 18); if (bt) S(b, a, 'D', 6, 2, a, { id: 'scar' }); },
    ai: (b, a) => dmgAI(b.allies(a).some(x => x.c.race === 'Bull Terrier') ? 30 : 18)(b, a) },
  14: { tg: 'none', run(b, a) { b.addFx(a, { k: 'outlaw', t: 1, delay: N, id: 'out', lbl: 'Ignore 30 % Défense' }, a); }, ai: selfAI('outlaw', 8) },
  15: { tg: 'enemy', attack: 1, run(b, a, t) { b.basic(a, t, { mult: 1.23, pierce: true }); }, ai: (b, a) => { const t = low(b, a); const d = b.basicDmg(a, t) * 1.23; return { s: d + 3 + killB(d, t), t }; } },
  16: { tg: 'none', run(b, a) { S(b, a, 'P', 35, 1, a, { pct: 1, id: 'nit', delay: N }); }, ai: selfAI('stat', 10) },
  17: { tg: 'none', run(b, a) { b.addFx(a, { k: 'rebel', t: Infinity, id: 'reb', lbl: 'Protégé' }, a); }, ai: selfAI('rebel', 7) },
  18: { tg: 'none', run(b, a) { S(b, a, 'I', 25, 2, a, { pct: 1, id: 'wild', delay: N }); }, ai: selfAI('stat', 9) },
  19: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 16) > 0 && !t.ko && b.roll(30)) { b.addFx(t, { k: 'stun', t: Infinity, neg: 1, lbl: 'Étourdi' }, a) && b.say(`${t.c.name} est étourdi !`, 'ab'); } }, ai: dmgAI(21) },
  20: { passive: 1 },
  21: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 19) > 0 && !t.ko) b.addFx(t, { k: 'halfCrit', t: 2, neg: 1, id: 'bru', lbl: 'Critiques ÷ 2' }, a); }, ai: dmgAI(21) },
  22: { tg: 'enemy', run(b, a, t) { S(b, t, 'V', -12, 2, a, { id: 'dies' }); }, ai: (b, a) => ({ s: 10, t: fast(b, a) }) },
  23: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'noHeal', t: 2, neg: 1, id: 'gol', lbl: 'Soins bloqués' }, a); }, ai: (b, a) => ({ s: 6, t: low(b, a) }) },
  24: { tg: 'none', run(b, a) { b.addFx(a, { k: 'reflect', t: 2, id: 'roc', lbl: 'Renvoie 20 %' }, a); }, ai: selfAI('reflect', 10) },
  25: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, 9); if (!t.ko) b.abHit(a, t, 9); }, ai: dmgAI(18) },
  26: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'silence', t: 1, neg: 1, id: 'val', lbl: 'Silence Radio' }, a); },
    ai: (b, a) => { const t = b.legalTargets(a).find(x => x.actedTurn !== b.turn && b.abilityState(x).ok); return t ? { s: 14, t } : null; } },
  27: { tg: 'ally', run(b, a, t) { b.addFx(t, { k: 'guard', src: a.uid, t: 2, id: 'tit', lbl: 'Protégé par Titan' }, a); }, ai: (b, a) => { const t = weakAlly(b, a); return t && t.hp < 70 ? { s: 10, t } : null; } },
  28: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'havoc', t: 2, neg: 1, id: 'hav', lbl: '25 % de rater' }, a); }, ai: (b, a) => ({ s: 12, t: strong(b, a) }) },
  29: { tg: 'none', zone: 1, attack: 1, run(b, a) { for (const e of b.enemies(a)) b.abHit(a, e, 11, { zone: true }); }, ai: (b, a) => ({ s: 11 * b.enemies(a).length * 0.9 }) },
  30: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'taunt', src: a.uid, t: Infinity, neg: 1, lbl: 'Provoqué' }, a); }, ai: (b, a) => b.allies(a).some(x => x.hp < 40) && a.hp > 60 ? { s: 11, t: strong(b, a) } : null },
  31: { tg: 'enemy', run(b, a, t) { S(b, t, 'M', -10, 2, a, { id: 'mag' }); }, ai: (b, a) => ({ s: 6, t: strong(b, a) }) },
  32: { tg: 'none', run(b, a) { for (const x of b.allies(a)) b.heal(x, 18); }, ai: (b, a) => { const m = b.allies(a).reduce((s, x) => s + Math.min(18, 100 - x.hp), 0); return m > 10 ? { s: m * 0.7 } : null; } },
  33: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'tire', t: 2, neg: 1, id: 'str', lbl: 'Pneu Crevé' }, a); }, ai: (b, a) => { const t = b.legalTargets(a).find(x => x.cd <= 1 && AB[x.c.n] && !AB[x.c.n].passive); return t ? { s: 9, t } : null; } },
  34: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, t.basicTurn === b.turn ? 25 : 17); },
    ai: (b, a) => { const ts = b.legalTargets(a); const t = ts.find(x => x.basicTurn === b.turn) || low(b, a); const n = t.basicTurn === b.turn ? 25 : 17; return { s: n + killB(n, t) + (100 - t.hp) * 0.12, t }; } },
  35: { tg: 'none', run(b, a) { b.addFx(a, { k: 'rumble', t: 2, id: 'rum', lbl: 'Vengeance prête' }, a); }, ai: (b, a) => b.allies(a).some(x => x.hp < 35) ? { s: 12 } : null },
  36: { tg: 'none', run(b, a) { const S2 = b.side[a.side]; S2.tfx = S2.tfx.filter(x => x.k !== 'decoy'); S2.tfx.push({ k: 'decoy', owner: a.uid, t: 2 }); }, ai: (b, a) => b.allies(a).length && !b.side[a.side].tfx.some(x => x.k === 'decoy') ? { s: 12 } : null },
  37: { tg: 'none', run(b, a) { for (const x of b.allies(a)) b.addFx(x, { k: 'basicPct', v: 15, t: 2, id: 'onyx' + a.uid, lbl: '+15 % dégâts' }, a); }, ai: (b, a) => b.allies(a).length ? { s: 6 + 4 * b.allies(a).length } : null },
  38: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, t.hp > b.maxHp * 0.8 ? 33 : 20); },
    ai: (b, a) => { const ts = b.legalTargets(a); const t = ts.find(x => x.hp > b.maxHp * 0.8) || low(b, a); const n = t.hp > b.maxHp * 0.8 ? 33 : 20; return { s: n + killB(n, t), t }; } },
  39: { tg: 'none', run(b, a) { b.addFx(a, { k: 'jugg', t: 2, id: 'jug', lbl: 'Défi du Destin' }, a); }, ai: selfAI('jugg', 8) },
  40: { tg: 'none', run(b, a) { b.addFx(a, { k: 'imperator', t: 2, id: 'imp', lbl: 'Ordre du Patron' }, a); }, ai: (b, a) => b.allies(a).length ? { s: 14 + 4 * b.allies(a).length } : null },
  41: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 13) > 0 && !t.ko) S(b, t, 'D', -7, 1, a, { id: 'fli' }); }, ai: dmgAI(15) },
  42: { tg: 'none', run(b, a) { b.addFx(a, { k: 'jett', t: Infinity, id: 'jet', lbl: 'Fer Chanceux' }, a); }, ai: selfAI('jett', 6) },
  43: { passive: 1 },
  44: { tg: 'none', run(b, a) { S(b, a, 'D', 9, 2, a, { id: 'kno' }); S(b, a, 'M', 6, 2, a, { id: 'kno' }); }, ai: selfAI('stat', 8) },
  45: { tg: 'none', run(b, a) { b.addFx(a, { k: 'vandal', t: Infinity, id: 'van', lbl: '−18 % prochaine attaque' }, a); }, ai: selfAI('vandal', 7) },
  46: { tg: 'none', can: (b, a) => b.side[a.side].lastBonus ? true : 'Aucun bonus allié à copier',
    run(b, a) { const l = b.side[a.side].lastBonus; S(b, a, l.s, l.pct || l.v, 2, a, { pct: !!l.pct, id: 'sab' }); }, ai: (b, a) => ({ s: 10 }) },
  47: { tg: 'none', run(b, a) { S(b, a, 'V', 13, 1, a, { id: 'cr1', delay: N }); S(b, a, 'V', -5, 1, a, { id: 'cr2', delay: N + 1 }); }, ai: selfAI('stat', 5) },
  48: { tg: 'enemy', run(b, a, t) { S(b, t, 'D', -8, 2, a, { id: 'gri' }); S(b, a, 'D', 8, 2, a, { id: 'gri' }); }, ai: (b, a) => ({ s: 10, t: low(b, a) }) },
  49: { tg: 'none', run(b, a) { b.addFx(a, { k: 'raze', t: Infinity, id: 'raz', lbl: 'Virage Serré prêt' }, a); }, ai: (b, a) => b.enemies(a).filter(e => e.hp < 50).length >= 2 && !has(a, 'raze') ? { s: 12 } : null },
  50: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'noZone', t: Infinity, neg: 1, lbl: 'Zone Interdite' }, a); }, ai: (b, a) => { const t = b.legalTargets(a).find(x => AB[x.c.n] && AB[x.c.n].zone && x.cd <= 1); return t ? { s: 12, t } : null; } },
  51: { tg: 'enemy', run(b, a, t) { S(b, t, 'P', -10, 1, a, { id: 'sla' }); b.addFx(t, { k: 'noCounter', t: 1, neg: 1, id: 'slc', lbl: 'Pas de riposte' }, a); },
    ai: (b, a) => { const t = b.legalTargets(a).find(x => x.actedTurn !== b.turn); return t ? { s: 8, t: strong(b, a).actedTurn !== b.turn ? strong(b, a) : t } : null; } },
  52: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'mark', n: 3, side: a.side, src: a.uid, t: Infinity, neg: 1, id: 'jun' + a.uid, lbl: 'Marqué' }, a); }, ai: (b, a) => b.allies(a).length ? { s: 9 + 4 * b.allies(a).length, t: low(b, a) } : null },
  53: { tg: 'none', run(b, a) { b.addFx(a, { k: 'raptor', t: 2, id: 'rap', lbl: '−20 % dégâts de base' }, a); }, ai: selfAI('raptor', 10) },
  54: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 15) > 0 && !t.ko) { const i = b.queue.indexOf(t);
      if (i >= 0 && i < b.queue.length - 1) { b.queue.splice(i, 1); b.queue.splice(i + 1, 0, t); } else if (i < 0) t.flags.push = 1; b.say(`${t.c.name} est repoussé dans l'ordre de jeu.`); } }, ai: dmgAI(17) },
  55: { tg: 'enemy', zone: 1, attack: 1, run(b, a, t) { b.abHit(a, t, 12); const o = b.enemies(a).filter(e => e !== t).sort((x, y) => x.hp - y.hp)[0]; if (o) b.abHit(a, o, 7, { zone: true }); }, ai: dmgAI(19) },
  56: { tg: 'enemy', run(b, a, t) { S(b, t, 'V', -9, 2, a, { id: 'ban' }); S(b, t, 'M', -9, 2, a, { id: 'ban' }); }, ai: (b, a) => ({ s: 9, t: fast(b, a) }) },
  57: { tg: 'none', run(b, a) { b.addFx(a, { k: 'riot', v: 0, t: 2, id: 'rio', lbl: 'Dérapage Contrôlé' }, a); }, ai: selfAI('riot', 6) },
  58: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 18) > 0 && !t.ko) b.addFx(t, { k: 'noDefBonus', t: 1, neg: 1, id: 'tem', lbl: 'Bonus de Défense coupés' }, a); }, ai: dmgAI(19) },
  59: { tg: 'none', run(b, a) { S(b, a, 'P', 12, 1, a, { id: 'st1', delay: N }); S(b, a, 'I', 12, 1, a, { id: 'st1', delay: N }); S(b, a, 'D', -8, 1, a, { id: 'st2', delay: N + 1 }); }, ai: selfAI('stat', 8) },
  60: { tg: 'none', run(b, a) { b.addFx(a, { k: 'ares', t: 2, id: 'are', lbl: 'Loi du Plus Fort' }, a); }, ai: (b, a) => b.enemies(a).some(e => e.hp < 25) && b.allies(a).length ? { s: 11 } : null },
  61: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, 10); S(b, a, 'V', 6, 2, a, { id: 'ves', delay: N }); }, ai: dmgAI(13) },
  62: { tg: 'ally+enemy', run(b, a, t, t2) { if (t && t2 && !t.ko && !t2.ko) { b.say(`${t.c.name} attaque en relais.`); b.basic(t, t2, { mult: 0.5, extra: true }); } },
    ai: (b, a) => { const t = b.allies(a).sort((x, y) => b.stat(y, 'P') - b.stat(x, 'P'))[0]; return t ? { s: 9, t, t2: low(b, a) } : null; } },
  63: { tg: 'enemy', run(b, a, t) { S(b, t, 'I', -6, 3, a, { id: 'dan' }); }, ai: (b, a) => ({ s: 5, t: b.legalTargets(a).sort((x, y) => b.stat(y, 'I') - b.stat(x, 'I'))[0] }) },
  64: { tg: 'none', run(b, a) { b.addFx(a, { k: 'bianca', t: 2, id: 'bia', lbl: 'Garde Haute' }, a); }, ai: selfAI('bianca', 11) },
  65: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'limiter', t: Infinity, neg: 1, lbl: 'Limiteur' }, a); }, ai: (b, a) => { const t = b.legalTargets(a).find(x => x.cd <= 1 && AB[x.c.n] && AB[x.c.n].attack); return t ? { s: 7, t } : null; } },
  66: { tg: 'none', run(b, a) { b.addFx(a, { k: 'talon', t: Infinity, id: 'tal', lbl: 'Piège à Sable prêt' }, a); }, ai: (b, a) => b.enemies(a).length >= 2 && !has(a, 'talon') ? { s: 9 } : null },
  67: { tg: 'none', run(b, a) { S(b, a, 'M', 8, 2, a, { id: 'kob', delay: N }); b.addFx(a, { k: 'kobalt', t: 2, delay: N, id: 'kobh', lbl: 'Réglage Fin' }, a); }, ai: selfAI('kobalt', 8) },
  68: { tg: 'none', run(b, a) { b.addFx(a, { k: 'swapVI', t: 2, delay: N, id: 'zor', lbl: 'Vitesse ⇄ Instinct' }, a); }, ai: (b, a) => null },
  69: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, b.stat(a, 'D') > b.stat(t, 'D') ? 24 : 17); },
    ai: (b, a) => { const t = low(b, a); const n = b.stat(a, 'D') > b.stat(t, 'D') ? 24 : 17; return { s: n + killB(n, t), t }; } },
  70: { tg: 'enemy', attack: 1, run(b, a, t) { const r = b.abHit(a, t, 10); const w = weakAlly(b, a); if (r > 0 && w) b.heal(w, r, 'Point Mort'); }, ai: (b, a) => { const w = weakAlly(b, a); return { s: 10 + (w ? Math.min(10, 100 - w.hp) * 0.6 : 0), t: low(b, a) }; } },
  71: { tg: 'none', run(b, a) { b.addFx(a, { k: 'corsair', v: 0, t: 2, delay: N, id: 'cor', lbl: 'Tension de Chaîne' }, a); b.addFx(a, { k: 'corsairOn', t: 2, delay: N, id: 'coro' }, a); }, ai: selfAI('corsair', 7) },
  72: { tg: 'enemy', attack: 1, can: (b, a) => a.dmgPrev === 0 ? true : 'A subi des dégâts au tour précédent', run(b, a, t) { b.abHit(a, t, 20); }, ai: dmgAI(20) },
  73: { tg: 'none', run(b, a) { a.fx = a.fx.filter(x => !(x.k === 'stat' && (x.v || x.pct) < 0)); b.addFx(a, { k: 'dorian', t: 2, id: 'dor', lbl: 'Immunisé aux malus' }, a); },
    ai: (b, a) => a.fx.some(x => x.k === 'stat' && (x.v || x.pct) < 0) ? { s: 12 } : null },
  74: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'poison', t: 3, neg: 1, id: 'bel', lbl: 'Empoisonné' }, a); }, ai: (b, a) => ({ s: 9, t: strong(b, a) }) },
  75: { tg: 'enemy', attack: 1, run(b, a, t) { if (b.abHit(a, t, 12) > 0 && !t.ko) b.addFx(t, { k: 'noBasic', t: Infinity, neg: 1, lbl: 'Pas d\'attaque de base' }, a); }, ai: dmgAI(15) },
  76: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, 16); if (!a.ko) { b.say(`${a.c.name} subit 8 dégâts.`); b.damage(null, a, 8, { fixed: true }); } }, ai: (b, a) => a.hp > 30 ? dmgAI(10)(b, a) : null },
  77: { tg: 'none', run(b, a) { b.addFx(a, { k: 'isolde', t: 2, id: 'iso', lbl: 'Lien de Meute' }, a); }, ai: (b, a) => b.allies(a).length >= 2 ? selfAI('isolde', 7)(b, a) : null },
  78: { tg: 'none', run(b, a) { b.addFx(a, { k: 'seraph', t: 2, delay: N, id: 'ser', lbl: 'Déclencheur' }, a); }, ai: (b, a) => b.enemies(a).some(e => e.usedAbility) ? selfAI('seraph', 10)(b, a) : null },
  79: { tg: 'enemy', run(b, a, t) { b.addFx(t, { k: 'vortex', t: Infinity, neg: 1, lbl: 'Défaut de fabrication' }, a); }, ai: (b, a) => ({ s: 6, t: strong(b, a) }) },
  80: { tg: 'none', run(b, a) { b.addFx(a, { k: 'cesare', t: 2, delay: N, id: 'ces', lbl: 'Couronne de Vitesse' }, a); }, ai: (b, a) => b.allies(a).length ? selfAI('cesare', 8 + 4 * b.allies(a).length)(b, a) : null },
  81: { tg: 'none', run(b, a) { b.addFx(a, { k: 'puck', t: 2, delay: N, id: 'puc', lbl: 'Départ à Froid' }, a); }, ai: selfAI('puck', 11) },
  82: { tg: 'enemy', run(b, a, t) { const mine = b.stat(a, 'D'), his = b.stat(t, 'D');
      b.addFx(a, { k: 'setD', v: his, t: 2, id: 'wil', lbl: 'Défense échangée' }, a); b.addFx(t, { k: 'setD', v: mine, t: 2, neg: mine < his, id: 'wil' + a.uid, lbl: 'Défense échangée' }, a); },
    ai: (b, a) => { const t = b.legalTargets(a).sort((x, y) => b.stat(y, 'D') - b.stat(x, 'D'))[0]; return b.stat(t, 'D') - b.stat(a, 'D') > 8 ? { s: 10, t } : null; } },
  83: { tg: 'none', run(b, a) { const n = b.allies(a).length; if (n) S(b, a, 'D', 3 * n, 2, a, { id: 'ham' }); }, ai: (b, a) => b.allies(a).length ? selfAI('stat', 4 + 2 * b.allies(a).length)(b, a) : null },
  84: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, t.hp > a.hp ? 20 : 14); }, ai: (b, a) => { const t = b.legalTargets(a).sort((x, y) => y.hp - x.hp)[0]; return { s: (t.hp > a.hp ? 20 : 14), t }; } },
  85: { passive: 1 },
  86: { tg: 'none', run(b, a) { b.addFx(a, { k: 'regen', t: 4, delay: N, id: 'mun', lbl: '+3 PV par tour' }, a); }, ai: (b, a) => a.hp < 85 ? selfAI('regen', 9)(b, a) : null },
  87: { tg: 'none', run(b, a) { b.addFx(a, { k: 'clive', t: 2, delay: N, id: 'cli', lbl: 'Franchise' }, a); }, ai: (b, a) => b.enemies(a).some(e => e.fx.some(x => ['raptor', 'bianca', 'wall', 'pippa'].includes(x.k))) ? { s: 12 } : null },
  88: { tg: 'none', run(b, a) { const S2 = b.side[a.side]; S2.tfx = S2.tfx.filter(x => x.k !== 'barnaby'); S2.tfx.push({ k: 'barnaby', t: 2 }); }, ai: (b, a) => !b.side[a.side].tfx.some(x => x.k === 'barnaby') && b.allies(a).length ? { s: 7 } : null },
  89: { tg: 'none', run(b, a) { b.addFx(a, { k: 'pippa', t: 2, id: 'pip', lbl: '15 dégâts max' }, a); }, ai: selfAI('pippa', 9) },
  90: { tg: 'enemy', run(b, a, t) { for (const s of STATS) S(b, t, s, -3, 2, a, { id: 'osw' }); }, ai: (b, a) => ({ s: 9, t: strong(b, a) }) },
  91: { tg: 'none', run(b, a) { b.addFx(a, { k: 'fergus', t: 2, id: 'fer', lbl: 'Fenêtre Ouverte' }, a); }, ai: selfAI('fergus', 9) },
  92: { tg: 'none', run(b, a) { b.addFx(a, { k: 'tilda', t: 2, delay: N, id: 'til', lbl: 'Effet Papillon' }, a); }, ai: (b, a) => b.enemies(a).some(e => b.stat(e, 'V') > b.stat(a, 'V')) ? selfAI('tilda', 7)(b, a) : null },
  93: { tg: 'enemy', zone: 1, attack: 1, run(b, a, t) { b.abHit(a, t, 11); const m = b.enemies(a).sort((x, y) => y.hp - x.hp)[0]; if (m) b.abHit(a, m, 11, { zone: m !== t }); }, ai: dmgAI(20) },
  94: { tg: 'none', run(b, a) { for (const x of b.allies(a)) b.addFx(x, { k: 'basil', t: 2, id: 'bas' + a.uid, lbl: '−3 dégâts de base' }, a); }, ai: (b, a) => b.allies(a).length ? { s: 5 + 3 * b.allies(a).length } : null },
  95: { tg: 'none', run(b, a) { b.addFx(a, { k: 'eudora', t: Infinity, id: 'eud', lbl: 'Bouton Secret' }, a); }, ai: () => null },
  96: { tg: 'none', run(b, a) { b.addFx(a, { k: 'dash', t: 2, delay: N, id: 'das', lbl: 'Course de Fond' }, a); }, ai: (b, a) => b.enemies(a).length >= 2 ? selfAI('dash', 8)(b, a) : null },
  97: { tg: 'none', run(b, a) { b.addFx(a, { k: 'prudence', t: 2, delay: N, id: 'pru', lbl: 'Dernier Rempart' }, a); }, ai: (b, a) => a.hp < 80 ? selfAI('prudence', 9)(b, a) : null },
  98: { tg: 'none', run(b, a) { for (const x of b.allies(a)) S(b, x, 'I', 5, 2, a, { id: 'wal' }); }, ai: (b, a) => b.allies(a).length ? { s: 4 + 2 * b.allies(a).length } : null },
  99: { tg: 'enemy', attack: 1, run(b, a, t) { b.abHit(a, t, ['Ultra Rare', 'Légendaire'].includes(t.c.rar) ? 30 : 20); },
    ai: (b, a) => { const ts = b.legalTargets(a); const t = ts.find(x => ['Ultra Rare', 'Légendaire'].includes(x.c.rar)) || low(b, a); const n = ['Ultra Rare', 'Légendaire'].includes(t.c.rar) ? 30 : 20; return { s: n + killB(n, t), t }; } },
  100: { tg: 'none', run(b, a) { b.addFx(a, { k: 'kingsley', t: 2, id: 'kin', lbl: 'À l\'Unisson' }, a); }, ai: (b, a) => b.allies(a).length ? selfAI('kingsley', 9)(b, a) : null },
};

G.BD = { Battle, AB, RAR, STATS, SN, waitFor, tot };
if (typeof module !== 'undefined') module.exports = G.BD;
})(typeof window !== 'undefined' ? window : globalThis);
