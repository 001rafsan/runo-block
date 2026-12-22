// RUNO Blockpur (ব্লকপুর): mine, craft and build on a map of block stacks. Pure rules: no screen, no network.
// Each turn: walk up to two squares (or stay), then one job: mine the top block of your square or a square next to you
// (one die, better pickaxes dig harder blocks), craft the next pickaxe, or build at your home corner.
// First to finish their house wins. 2 to 4 players, each for themselves.
export function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const BLOCKS = { dirt: { name: 'মাটি', hard: 1, tier: 0 }, wood: { name: 'কাঠ', hard: 2, tier: 0 }, stone: { name: 'পাথর', hard: 3, tier: 1 }, iron: { name: 'লোহা', hard: 4, tier: 2 }, gem: { name: 'রত্ন', hard: 4, tier: 3 } };
export const TOOLS = [{ name: 'খালি হাত' }, { name: 'কাঠের গাঁইতি', cost: { wood: 1 } }, { name: 'পাথরের গাঁইতি', cost: { wood: 1, stone: 1 } }, { name: 'লোহার গাঁইতি', cost: { wood: 1, iron: 1 } }];
export const RULES = { classic: { S: 6, house: { wood: 3, stone: 3, gem: 1 }, rounds: 36 }, quick: { S: 6, house: { wood: 2, stone: 2, iron: 1 }, rounds: 28 } };
const KINDS = ['wood', 'stone', 'iron', 'gem'];

export class Game {
  constructor({ n = 2, rnd = Math.random, rules = 'classic' } = {}) {
    n = Math.max(2, Math.min(4, n | 0)); const R = RULES[rules] || RULES.classic, S = R.S, N = S * S;
    Object.assign(this, { n, rnd, rules, S, need: R.house, rounds: R.rounds, round: 1, over: false, winner: -1, winners: [], gained: 0, prize: 0, phase: 'move',
      tool: Array(n).fill(0), bag: [...Array(n)].map(() => ({ wood: 0, stone: 0, iron: 0, gem: 0 })), house: [...Array(n)].map(() => ({ wood: 0, stone: 0, iron: 0, gem: 0 })), die: 0, last: null, mined: Array(n).fill(0) });
    this.homes = [0, N - 1, S - 1, N - S].slice(0, n); this.pos = this.homes.slice();
    this.stack = [...Array(N)].map((_, i) => { if (this.homes.includes(i)) return [];
      const r = rnd(), bottom = r < .12 ? 'gem' : r < .42 ? 'iron' : 'stone', mid = rnd() < .2 ? 'iron' : 'stone', top = rnd() < .38 ? ['wood', 'wood'] : rnd() < .3 ? ['stone'] : ['dirt'];
      return [bottom, mid, ...top]; });
    // make sure every kind exists in fair numbers: at least n+1 gems and 2n+2 iron
    const fix = (kind, want, layer) => { let have = this.stack.flat().filter(b => b === kind).length; for (let i = 0; have < want && i < N * 3; i++) { const t = Math.floor(rnd() * N); if (this.stack[t].length && this.stack[t][layer] !== kind && this.stack[t][layer] !== 'gem') { this.stack[t][layer] = kind; have++; } } };
    fix('gem', n + 2, 0); fix('iron', 2 * n + 3, 1); fix('wood', 6 * n, 3);
    this.turn = Math.floor(rnd() * n); this.first = this.turn;
  }
  top(i) { const s = this.stack[i]; return s.length ? s[s.length - 1] : null; }
  dist(a, b) { const S = this.S; return Math.abs(a % S - b % S) + Math.abs(Math.floor(a / S) - Math.floor(b / S)); }
  reach(p) { const out = []; for (let i = 0; i < this.S * this.S; i++) if (this.dist(this.pos[p], i) <= 2 && !this.pos.some((q, k) => k !== p && q === i)) out.push(i); return out; }
  near(p) { const out = []; for (let i = 0; i < this.S * this.S; i++) if (this.dist(this.pos[p], i) <= 1 && this.top(i)) out.push(i); return out; }
  canMine(p, i) { const b = this.top(i); return !!b && this.dist(this.pos[p], i) <= 1 && this.tool[p] >= BLOCKS[b].tier; }
  mineNeed(p, i) { const b = BLOCKS[this.top(i)]; return b.hard <= 1 ? 1 : Math.max(2, b.hard + 1 - this.tool[p]); }
  canCraft(p) { const t = TOOLS[this.tool[p] + 1]; return !!t && Object.entries(t.cost).every(([k, v]) => this.bag[p][k] >= v); }
  buildable(p) { if (this.pos[p] !== this.homes[p]) return []; return KINDS.filter(k => (this.need[k] || 0) > this.house[p][k] && this.bag[p][k] > 0); }
  done(p) { return Object.entries(this.need).every(([k, v]) => this.house[p][k] >= v); }
  moves() {
    if (this.over) return []; const p = this.turn;
    if (this.phase === 'move') return this.reach(p).map(to => ({ t: 'go', to }));
    const m = this.near(p).filter(i => this.canMine(p, i)).map(at => ({ t: 'mine', at }));
    if (this.canCraft(p)) m.push({ t: 'craft' }); if (this.buildable(p).length) m.push({ t: 'build' }); m.push({ t: 'rest' }); return m;
  }
  act(p, a) {
    if (this.over || p !== this.turn || !a) return false;
    if (a.t === 'go') { if (this.phase !== 'move' || !this.reach(p).includes(a.to)) return false; const res = { t: 'go', from: this.pos[p], to: a.to }; this.pos[p] = a.to; this.phase = 'act'; this.last = { p, ...res }; return res; }
    if (this.phase !== 'act') return false; let res;
    if (a.t === 'mine') { const i = a.at | 0; if (!this.canMine(p, i)) return false; const b = this.top(i), need = this.mineNeed(p, i), d = 1 + Math.floor(this.rnd() * 6); this.die = d;
      res = { t: 'mine', at: i, block: b, need, die: d }; if (d >= need) { this.stack[i].pop(); res.ok = true; if (b !== 'dirt') { this.bag[p][b]++; this.mined[p]++; } res.under = this.top(i); } }
    else if (a.t === 'craft') { if (!this.canCraft(p)) return false; const t = TOOLS[this.tool[p] + 1]; for (const [k, v] of Object.entries(t.cost)) this.bag[p][k] -= v; this.tool[p]++; res = { t: 'craft', tool: this.tool[p] }; }
    else if (a.t === 'build') { const ks = this.buildable(p); if (!ks.length) return false; const put = []; for (const k of ks) { const n = Math.min(this.bag[p][k], this.need[k] - this.house[p][k]); this.bag[p][k] -= n; this.house[p][k] += n; for (let j = 0; j < n; j++) put.push(k); } res = { t: 'build', put };
      if (this.done(p)) { this.last = { p, ...res }; this.finish([p]); res.end = true; return res; } }
    else if (a.t === 'rest') res = { t: 'rest' };
    else return false;
    this.last = { p, ...res }; this.pass(res); return res;
  }
  pass(res) {
    const q = (this.turn + 1) % this.n; if (q === this.first) this.round++;
    if (this.round > this.rounds) { const score = p => Object.keys(this.need).reduce((s, k) => s + Math.min(this.house[p][k], this.need[k]), 0) * 10 + this.mined[p], top = Math.max(...[...Array(this.n).keys()].map(score)); this.finish([...Array(this.n).keys()].filter(p => score(p) === top)); res.end = true; return; }
    this.turn = q; this.phase = 'move';
  }
  progress(p) { const tot = Object.values(this.need).reduce((a, b) => a + b, 0), got = Object.keys(this.need).reduce((s, k) => s + Math.min(this.house[p][k], this.need[k]), 0); return [got, tot]; }
  finish(w) { this.phase = 'over'; this.over = true; this.winners = w; this.winner = w[0]; this.turn = this.winner; this.gained = 40 + (this.rounds - this.round) * 2; this.prize = this.gained; }
  snapshot() { const { rnd, ...s } = this; return JSON.parse(JSON.stringify(s)); }
  static fromSnapshot(s, rnd = Math.random) { const g = Object.create(Game.prototype); Object.assign(g, JSON.parse(JSON.stringify(s)), { rnd }); return g; }
}
export const viewFor = g => g.snapshot();
export const adopt = s => Game.fromSnapshot(s);
export function legal(g, p) { return g.over || p !== g.turn ? [] : g.moves(); }
// bots: what do I need next (a pickaxe, wood, stone, iron, a gem, or to go home and build)? then walk toward it and dig
function wants(g, p) {
  const b = g.bag[p], h = g.house[p], N = g.need, t = g.tool[p], w = new Set(), left = k => (N[k] || 0) - h[k] - b[k];
  const goal = KINDS.filter(k => left(k) > 0), top = goal.includes('gem') ? 3 : goal.includes('iron') ? 2 : goal.includes('stone') ? 1 : 0;
  if (t < top) { const c = TOOLS[t + 1].cost; for (const [k, v] of Object.entries(c)) if (b[k] < v) w.add(k); }
  for (const k of goal) if (BLOCKS[k].tier <= t) w.add(k);
  if (!w.size) w.add(t >= 1 ? 'stone' : 'wood'); return w;
}
export function think(g, rnd = Math.random) {
  if (g.over) return null; const p = g.turn, w = wants(g, p);
  if (g.phase === 'act') {
    if (g.buildable(p).length) return { t: 'build' };
    if (g.canCraft(p) && g.tool[p] < 3) return { t: 'craft' };
    const ms = g.near(p).filter(i => g.canMine(p, i)).map(i => ({ i, v: (w.has(g.top(i)) ? 10 : 0) + (g.top(i) === 'dirt' ? 3 : 0) + (g.stack[i].some(b => w.has(b)) ? 2 : 0) - g.mineNeed(p, i) * .3 + rnd() })).sort((a, b) => b.v - a.v);
    if (ms.length && ms[0].v > 1) return { t: 'mine', at: ms[0].i };
    return { t: 'rest' };
  }
  const home = g.homes[p], carry = Object.keys(g.need).some(k => g.bag[p][k] > 0 && g.house[p][k] < g.need[k]);
  const goalDone = Object.keys(g.need).every(k => g.house[p][k] + g.bag[p][k] >= g.need[k]);
  let best = g.pos[p], s = -Infinity;
  for (const to of g.reach(p)) { let v = 0;
    if (goalDone || (carry && rnd() < .25)) v = -g.dist(to, home) * 3;
    else { let near = 99; for (let i = 0; i < g.S * g.S; i++) if (g.top(i) && g.canMine(p, i) && (w.has(g.top(i)) || (g.top(i) === 'dirt' && g.stack[i].some(b => w.has(b))))) near = Math.min(near, Math.max(0, g.dist(to, i) - 1) + (w.has(g.top(i)) ? 0 : 1)); v = -near * 2; }
    v += rnd() * .5; if (v > s) { s = v; best = to; } }
  return { t: 'go', to: best };
}
export function applyMove(g, p, a) { if (!a || !['go', 'mine', 'craft', 'build', 'rest'].includes(a.t)) return false; return g.act(p, a); }
export function sanitize(m) { const t = String(m?.t || ''), I = v => Math.max(0, Math.min(63, v | 0)); if (t === 'go') return { t, to: I(m.to) }; if (t === 'mine') return { t, at: I(m.at) }; if (['craft', 'build', 'rest'].includes(t)) return { t }; return null; }
export function waitFor(g, a, res) { if (a.t === 'deal') return 1500; return a.t === 'mine' ? 1400 : 800; }
export const GAME = { id: 'block', min: 2, max: 4, modes: [2, 3, 4], mode: 2 };
export const VARIANTS = ['classic', 'quick'];
export const create = ({ n, rnd, rules }) => new Game({ n, rnd, rules });
