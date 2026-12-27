// The block grid of Blockpur: what every kind of block is, how daylight and lamplight run through the world, how a piece of
// the world becomes a mesh, and the ray that finds the block you look at.
import * as THREE from 'three';
import { ID } from './btex.js';
// kind: 0 cube, 1 leaves, 2 water, 3 plant, 4 glass. em: own light 0..15. hard: seconds to break with the pick
const B = (name, top, side = top, bottom = side, o = {}) => ({ name, top: ID[top], side: ID[side], bottom: ID[bottom], kind: 0, em: 0, hard: .5, snd: 'soft', ...o });
const LEAF = o => ({ kind: 1, hard: .15, snd: 'leaf', ...o }), PLANT = o => ({ kind: 3, hard: .05, snd: 'leaf', ...o }), HARD = o => ({ hard: .8, snd: 'stone', ...o }), WOOD = o => ({ hard: .6, snd: 'wood', ...o });
export const TYPES = [null,
  B('ঘাস', 'grass', 'grassSide', 'dirt', { tint: 1, turf: 1, drop: 2 }), B('মাটি', 'dirt', 'dirt', 'dirt', { any: 1 }), B('পাথর', 'stone', 'stone', 'stone', HARD({ any: 1 })), B('কাঠ', 'logTop', 'log', 'logTop', WOOD()), B('পাতা', 'leaf', 'leaf', 'leaf', LEAF({ bunch: ID.leafB, tint: 1 })), B('বালি', 'sand'), B('তক্তা', 'plank', 'plank', 'plank', WOOD()), B('কাচ', 'glass', 'glass', 'glass', { kind: 4, hard: .2, snd: 'glass' }), B('পানি', 'grass', 'grass', 'grass', { kind: 2 }),
  B('শেওলা পাথর', 'cobble', 'cobble', 'cobble', HARD({ any: 1 })), B('সাদা কাঠ', 'logTop', 'birch', 'logTop', WOOD({ drop: 4 })), B('সোনালি পাতা', 'birchLeaf', 'birchLeaf', 'birchLeaf', LEAF({ bunch: ID.birchB })), B('পাইন পাতা', 'pine', 'pine', 'pine', LEAF({ bunch: ID.pineB })), B('পাহাড়ি মাটি', 'cliff', 'cliff', 'cliff', HARD({ hard: .6, any: 1 })), B('ইট', 'brick', 'brick', 'brick', HARD()), B('লণ্ঠন', 'lamp', 'lamp', 'lamp', { em: 14, glow: 1, snd: 'glass' }),
  B('বেগুনি ঘাস', 'vgrass', 'vgrassSide', 'vstone', { turf: 2, drop: 18 }), B('আঁধার পাথর', 'vstone', 'vstone', 'vstone', HARD({ any: 1 })), B('আঁধার কাঠ', 'vlogTop', 'vlog', 'vlogTop', WOOD()), B('বেগুনি পাতা', 'vleaf', 'vleaf', 'vleaf', LEAF({ bunch: ID.vleafB, em: 3 })), B('স্ফটিক', 'crystal', 'crystal', 'crystal', HARD({ em: 12, glow: 1, snd: 'glass' })), B('রুন পাথর', 'rune', 'rune', 'rune', HARD({ hard: 99 })), B('জ্বলা রুন', 'runeLit', 'runeLit', 'runeLit', HARD({ hard: 99, em: 13, glow: .8 })),
  B('পপি', 'poppy', 'poppy', 'poppy', PLANT()), B('ডেইজি', 'daisy', 'daisy', 'daisy', PLANT()), B('নীল ঘণ্টা', 'bell', 'bell', 'bell', PLANT()), B('ঝোপ', 'fern', 'fern', 'fern', PLANT({ tint: 1, size: 1.25 })), B('ব্যাঙের ছাতা', 'mush', 'mush', 'mush', PLANT({ size: .7 })), B('তারাফুল', 'vbloom', 'vbloom', 'vbloom', PLANT({ em: 6, glow: .5 })), B('বেগুনি ঝোপ', 'vfern', 'vfern', 'vfern', PLANT({ size: 1.2 })), B('লতা', 'vine', 'vine', 'vine', PLANT({ hang: 1, em: 3 })),
  B('টালি', 'roof', 'roof', 'roof', HARD()), B('খড়', 'hay', 'hay', 'hay', { snd: 'leaf' }), B('সোনা', 'gold', 'gold', 'gold', HARD({ glow: .12 })), B('তুষার', 'snow', 'snow', 'snow'), B('রাস্তা', 'path', 'path', 'dirt', { drop: 2 }), B('সাদা কাপড়', 'wool', 'wool', 'wool'),
  ...[['লাল কাপড়', 'red'], ['কমলা কাপড়', 'orange'], ['হলুদ কাপড়', 'yellow'], ['সবুজ কাপড়', 'green'], ['আকাশি কাপড়', 'sky'], ['নীল কাপড়', 'blue'], ['বেগুনি কাপড়', 'purple'], ['গোলাপি কাপড়', 'pink'], ['কালো কাপড়', 'black'], ['খয়েরি কাপড়', 'brown']].map(([n, k]) => B(n, k, k, k)),
  B('গাঢ় তক্তা', 'plankDark', 'plankDark', 'plankDark', WOOD()), B('ফিকে তক্তা', 'plankPale', 'plankPale', 'plankPale', WOOD()), B('পাথরের ইট', 'sbrick', 'sbrick', 'sbrick', HARD()), B('মার্বেল', 'marble', 'marble', 'marble', HARD()), B('সাদাকালো টাইলস', 'tiles', 'tiles', 'tiles', HARD()), B('লোহা', 'iron', 'iron', 'iron', HARD()), B('বইয়ের তাক', 'plank', 'books', 'plank', WOOD())];
export const AIR = 0, GRASS = 1, DIRT = 2, STONE = 3, LOG = 4, LEAVES = 5, SAND = 6, PLANK = 7, GLASS = 8, WATER = 9, COBBLE = 10, BIRCH = 11, BLEAF = 12, PINE = 13, CLIFF = 14, BRICK = 15, LAMP = 16, VGRASS = 17, VSTONE = 18, VLOG = 19, VLEAF = 20, CRYSTAL = 21, RUNE = 22, RUNELIT = 23, POPPY = 24, DAISY = 25, BELL = 26, FERN = 27, MUSH = 28, VBLOOM = 29, VFERN = 30, VINE = 31, ROOF = 32, HAY = 33, GOLD = 34, SNOW = 35, PATH = 36, WOOL = 37, RED = 38, ORANGE = 39, YELLOW = 40, GREEN = 41, SKY = 42, BLUE = 43, PURPLE = 44, PINK = 45, BLACK = 46, BROWN = 47, DPLANK = 48, WPLANK = 49, SBRICK = 50, MARBLE = 51, TILES = 52, IRON = 53, BOOKS = 54;
const K = TYPES.map(t => t ? t.kind : 9), OPQ = Uint8Array.from(TYPES, t => t && t.kind === 0 ? 1 : 0), DIM = Uint8Array.from(TYPES, t => t ? t.kind === 1 ? 2 : t.kind === 2 ? 1 : 0 : 0), EM = Uint8Array.from(TYPES, t => t?.em || 0);
export const SOLID = Uint8Array.from(TYPES, t => t && (t.kind === 0 || t.kind === 1 || t.kind === 4) ? 1 : 0); // what stops a body
export const C = 16; // blocks along one side of a mesh piece
// normal, corner and the two directions of each face: +x -x +y -y +z -z
const F = [[1, 0, 0, 1, 0, 1, 0, 0, -1, 0, 1, 0], [-1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, -1], [0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], [0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, 1, 0, 0, -1, 0, 0, 0, 1, 0]], CU = [0, 1, 1, 0], CV = [0, 0, 1, 1];
const rnd = (x, y, z) => { let n = (x * 73856093 ^ y * 19349663 ^ z * 83492791) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export { rnd };
class Pile { constructor(n) { this.p = new Float32Array(n * 3); this.a = new Uint8Array(n * 4); this.b = new Uint8Array(n * 4); this.i = new Uint32Array(n * 1.5 | 0); this.n = this.k = 0; }
  need(v) { if (this.n + v < this.p.length / 3) return; const g = (A, m) => { const B2 = new A.constructor(A.length * 2 * (m || 1)); B2.set(A); return B2; }; this.p = g(this.p); this.a = g(this.a); this.b = g(this.b); this.i = g(this.i); }
  v(x, y, z, a, b, c, d, e, f, g, h) { const n = this.n++; this.p[n * 3] = x; this.p[n * 3 + 1] = y; this.p[n * 3 + 2] = z; const j = n * 4; this.a[j] = a; this.a[j + 1] = b; this.a[j + 2] = c; this.a[j + 3] = d; this.b[j] = e; this.b[j + 1] = f; this.b[j + 2] = g; this.b[j + 3] = h; }
  q(flip) { const n = this.n - 4, k = this.k; if (flip) this.i.set([n + 1, n + 2, n + 3, n + 1, n + 3, n], k); else this.i.set([n, n + 1, n + 2, n, n + 2, n + 3], k); this.k += 6; }
  geo(old, box) { const g = old || new THREE.BufferGeometry(); if (old) old.dispose(); const at = (A, m, n = false) => new THREE.BufferAttribute(A.slice(0, this.n * m), m, n); g.setAttribute('position', at(this.p, 3)); g.setAttribute('a0', at(this.a, 4)); g.setAttribute('a1', at(this.b, 4, true)); g.setIndex(new THREE.BufferAttribute(this.n > 65535 ? this.i.slice(0, this.k) : Uint16Array.from(this.i.subarray(0, this.k)), 1)); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); this.n = this.k = 0; return g; } }
const P0 = new Pile(16000), P1 = new Pile(16000), P2 = new Pile(4000);

export class Vox {
  constructor(W, H, D, { lowest = 0 } = {}) { Object.assign(this, { W, H, D, lowest, g: new Uint8Array(W * H * D), l: new Uint8Array(W * H * D), WD: W * D }); }
  i(x, y, z) { return x + this.W * (z + this.D * y); }
  at(x, y, z) { return x < 0 || y < 0 || z < 0 || x >= this.W || y >= this.H || z >= this.D ? 0 : this.g[x + this.W * (z + this.D * y)]; }
  put(x, y, z, v) { if (x >= 0 && y >= 0 && z >= 0 && x < this.W && y < this.H && z < this.D) this.g[x + this.W * (z + this.D * y)] = v; }
  solid(x, y, z) { return SOLID[this.at(Math.floor(x), Math.floor(y), Math.floor(z))]; }
  wet(x, y, z) { return this.at(Math.floor(x), Math.floor(y), Math.floor(z)) === WATER; }
  // the first free height above the highest solid block of a column, or from a given height down
  top(x, z, from = this.H - 1) { x = Math.floor(x); z = Math.floor(z); let y = Math.min(this.H - 1, Math.floor(from)); while (y >= 0 && !SOLID[this.at(x, y, z)]) y--; return y < 0 ? -1 : y + 1; }
  light(x, y, z) { x = Math.floor(x); y = Math.floor(y); z = Math.floor(z); if (y >= this.H) return 240; if (x < 0 || z < 0 || y < 0 || x >= this.W || z >= this.D) return 240; return this.l[this.i(x, y, z)]; }
  // daylight falls straight down and then creeps sideways, losing a step per block; lamps do the same from where they are
  relight(x0 = 0, x1 = this.W - 1, z0 = 0, z1 = this.D - 1) {
    x0 = Math.max(0, x0); z0 = Math.max(0, z0); x1 = Math.min(this.W - 1, x1); z1 = Math.min(this.D - 1, z1); const { W, H, D, WD, g, l } = this, whole = x0 === 0 && z0 === 0 && x1 === W - 1 && z1 === D - 1, bw = x1 - x0 + 1, old = whole ? null : new Uint8Array(bw * (z1 - z0 + 1) * H); let o = 0;
    if (old) for (let y = 0; y < H; y++) for (let z = z0; z <= z1; z++) { const i = this.i(x0, y, z); old.set(l.subarray(i, i + bw), o); o += bw; }
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { let s = 15; for (let y = H - 1, i = this.i(x, y, z); y >= 0; y--, i -= WD) { const t = g[i]; s = OPQ[t] ? 0 : Math.max(0, s - DIM[t]); l[i] = s << 4 | EM[t]; } }
    for (const sh of [4, 0]) {
      const mask = 15 << sh, keep = 15 << (4 - sh), Q = Array.from({ length: 16 }, () => []), get = i => l[i] >> sh & 15;
      for (let y = 0; y < H; y++) for (let z = z0; z <= z1; z++) for (let x = x0, i = this.i(x0, y, z); x <= x1; x++, i++) { const v = get(i);
        if (x === x0 && x > 0 && get(i - 1) > 1) Q[get(i - 1)].push(i - 1); if (x === x1 && x < W - 1 && get(i + 1) > 1) Q[get(i + 1)].push(i + 1); if (z === z0 && z > 0 && get(i - W) > 1) Q[get(i - W)].push(i - W); if (z === z1 && z < D - 1 && get(i + W) > 1) Q[get(i + W)].push(i + W);
        if (v > 1 && (sh === 0 || (x > x0 && get(i - 1) < v - 1) || (x < x1 && get(i + 1) < v - 1) || (z > z0 && get(i - W) < v - 1) || (z < z1 && get(i + W) < v - 1))) Q[v].push(i); }
      for (let v = 15; v > 1; v--) for (let k = 0; k < Q[v].length; k++) { const i = Q[v][k]; if (get(i) !== v) continue; const x = i % W, z = (i / W | 0) % D, y = i / WD | 0;
        for (let f = 0; f < 6; f++) { const n = F[f], a = x + n[0], b = y + n[1], c = z + n[2]; if (a < x0 || a > x1 || c < z0 || c > z1 || b < 0 || b >= H) continue; const j = a + W * (c + D * b), t = g[j]; if (OPQ[t]) continue; const w = v - 1 - DIM[t]; if (w > get(j)) { l[j] = l[j] & keep | w << sh; if (w > 1) Q[w].push(j); } } }
      void mask;
    }
    if (!old) return null; const hit = new Set(); o = 0; for (let y = 0; y < H; y++) for (let z = z0; z <= z1; z++) for (let x = x0, i = this.i(x0, y, z); x <= x1; x++, i++) if (l[i] !== old[o++]) { const a = x / C | 0, b = z / C | 0; hit.add(a + b * 1000); if (x % C === 0 && a) hit.add(a - 1 + b * 1000); if (x % C === C - 1) hit.add(a + 1 + b * 1000); if (z % C === 0 && b) hit.add(a + (b - 1) * 1000); if (z % C === C - 1) hit.add(a + (b + 1) * 1000); } return hit;
  }
  // the meshes of one piece: [solid, leaves and plants, water]; each vertex knows its picture, side, corner shade and light
  mesh(cx, cz, old = []) {
    const { W, H, D, g, WD } = this, x0 = cx * C, z0 = cz * C, x1 = Math.min(W, x0 + C), z1 = Math.min(D, z0 + C); let lo = H, hi = 0;
    for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) for (let y = 0, i = x + W * z; y < H; y++, i += WD) {
      const t = g[i]; if (!t) continue; const k = K[t], T = TYPES[t];
      if (k === 3) { this.plant(x, y, z, t, T); lo = Math.min(lo, y); hi = Math.max(hi, y); continue; }
      let open = false; for (let f = 0; f < 6; f++) { const n = F[f], a = x + n[0], b = y + n[1], c = z + n[2]; if (b < 0 || (y === 0 && f === 3)) continue; if (a < 0 || c < 0 || a >= W || c >= D) { if (!this.lowest) continue; } const o = this.at(a, b, c); if (OPQ[o]) continue; if (o && k === K[o] && k) continue; if (k === 2 && K[o] !== 9 && K[o] !== 3) { if (K[o] !== 1) continue; }
        open = true; k === 2 ? this.water(x, y, z, f) : this.face(k ? P1 : P0, x, y, z, f, T); }
      if (open) { lo = Math.min(lo, y); hi = Math.max(hi, y); if (k === 1) this.bush(x, y, z, T); }
    }
    const box = new THREE.Box3(new THREE.Vector3(x0 - 1, lo - 1, z0 - 1), new THREE.Vector3(x1 + 1, hi + 2, z1 + 1)); return [P0, P1, P2].map((p, k) => p.n ? p.geo(old[k], box) : (old[k]?.dispose(), null));
  }
  face(P, x, y, z, f, T) {
    const q = F[f], ax = x + q[0], ay = y + q[1], az = z + q[2], lay = f === 2 ? T.top : f === 3 ? T.bottom : T.side, fl = (T.tint ? 1 : 0) | (T.kind === 1 ? 2 : 0) | (T.glow ? 4 : 0), va = rnd(x, y, z) * 255, turn = T.kind === 0 && (f === 2 || T.any) ? (rnd(z + f, x, y) * 4 | 0) : 0, ao = [0, 0, 0, 0]; P.need(4);
    const o = this.i2(ax, ay, az); let r0 = 0;
    for (let k = 0; k < 4; k++) { const u = CU[k], v = CV[k], su = u * 2 - 1, sv = v * 2 - 1, ux = q[6] * su, uy = q[7] * su, uz = q[8] * su, vx = q[9] * sv, vy = q[10] * sv, vz = q[11] * sv, a = this.at(ax + ux, ay + uy, az + uz), b = this.at(ax + vx, ay + vy, az + vz), c = this.at(ax + ux + vx, ay + uy + vy, az + uz + vz), sa = K[a] < 2 && a ? 1 : 0, sb = K[b] < 2 && b ? 1 : 0, sc = K[c] < 2 && c ? 1 : 0, A = sa && sb ? 0 : 3 - sa - sb - sc; ao[k] = A;
      let s = o >> 4, m = o & 15, n = 1; if (!OPQ[a]) { const w = this.i2(ax + ux, ay + uy, az + uz); s += w >> 4; m += w & 15; n++; } if (!OPQ[b]) { const w = this.i2(ax + vx, ay + vy, az + vz); s += w >> 4; m += w & 15; n++; } if (!OPQ[c] && !(OPQ[a] && OPQ[b])) { const w = this.i2(ax + ux + vx, ay + uy + vy, az + uz + vz); s += w >> 4; m += w & 15; n++; } r0 = s;
      P.v(x + q[3] + q[6] * u + q[9] * v, y + q[4] + q[7] * u + q[10] * v, z + q[5] + q[8] * u + q[11] * v, lay, f, (k + turn) % 4, fl, s / n * 17, m / n * 17, [70, 135, 200, 255][A], va); }
    void r0; P.q(ao[0] + ao[2] < ao[1] + ao[3]);
  }
  i2(x, y, z) { return y >= this.H || x < 0 || z < 0 || x >= this.W || z >= this.D ? 240 : y < 0 ? 0 : this.l[x + this.W * (z + this.D * y)]; }
  cross(x, y, z, r, h, lay, fl, L, va, turn, y0 = 0) { P1.need(8); const s = (L >> 4) * 17, m = (L & 15) * 17; for (let j = 0; j < 2; j++) { const a = turn + j * 1.5708, c = Math.cos(a) * r, d = Math.sin(a) * r; P1.v(x - c, y + y0, z - d, lay, 2, 0, fl, s, m, fl & 2 ? 235 : 165, va); P1.v(x + c, y + y0, z + d, lay, 2, 1, fl, s, m, fl & 2 ? 235 : 165, va); P1.v(x + c, y + y0 + h, z + d, lay, 2, 2, fl, s, m, 255, va); P1.v(x - c, y + y0 + h, z - d, lay, 2, 3, fl, s, m, 255, va); P1.q(false); } }
  bush(x, y, z, T) { const a = rnd(x, y, z), b = rnd(z, y, x), L = Math.max(this.i2(x, y + 1, z), this.i2(x + 1, y, z), this.i2(x - 1, y, z), this.i2(x, y, z + 1), this.i2(x, y, z - 1)); this.cross(x + .5 + (a - .5) * .5, y + .5, z + .5 + (b - .5) * .5, .98, 1.75, T.bunch, 2 | (T.tint ? 1 : 0), L, a * 255, a * 3.14, -.88 + b * .2); }
  plant(x, y, z, t, T) { const a = rnd(x, y, z), b = rnd(z, y, x), s = T.size || 1; this.cross(x + .5 + (T.hang ? 0 : (a - .5) * .35), y, z + .5 + (T.hang ? 0 : (b - .5) * .35), .52 * s, T.hang ? 1 : .92 * s, T.top, 8 | (T.hang ? 16 : 0) | (T.tint ? 1 : 0) | (T.glow ? 4 : 0), this.i2(x, y, z), a * 255, a * 1.57); }
  water(x, y, z, f) { const q = F[f], up = this.at(x, y + 1, z) === WATER, h = up ? 1 : .86; P2.need(4); const dp = (a, b) => { if (this.at(a, y, b) !== WATER) return -1; let d = 0; while (d < 8 && this.at(a, y - d - 1, b) === WATER) d++; return d; }; const L = this.i2(x + q[0], y + q[1], z + q[2]);
    for (let k = 0; k < 4; k++) { const u = CU[k], v = CV[k], px = q[3] + q[6] * u + q[9] * v, py = q[4] + q[7] * u + q[10] * v, pz = q[5] + q[8] * u + q[11] * v; let shore = 0, fall = 0, ds = 0, dn = 0; if (f === 2) for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const t = this.at(x + px + a, y, z + pz + b), e = dp(x + px + a, z + pz + b); if (e >= 0) { ds += e; dn++; } if (t && t !== WATER && K[t] !== 3) shore = 255; if (t === WATER && this.at(x + px + a, y + 1, z + pz + b) === WATER) fall = 255; if (!t && this.at(x + px + a, y - 1, z + pz + b) !== WATER) shore = Math.max(shore, 160); } P2.v(x + px, y + (py ? h : 0), z + pz, f, dn ? Math.round(ds / dn * 20 + 14) : 60, 0, 0, (L >> 4) * 17, (L & 15) * 17, shore, fall); } P2.q(false); }
  // walks from block to block along a line: { x, y, z, n: side that was hit, d }
  ray(o, d, max = 7, wet = false) { let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z), n = [0, 0, 0], t = 0; const sx = Math.sign(d.x), sy = Math.sign(d.y), sz = Math.sign(d.z), ix = Math.abs(1 / d.x), iy = Math.abs(1 / d.y), iz = Math.abs(1 / d.z); let tx = (sx > 0 ? x + 1 - o.x : o.x - x) * ix, ty = (sy > 0 ? y + 1 - o.y : o.y - y) * iy, tz = (sz > 0 ? z + 1 - o.z : o.z - z) * iz; if (!sx) tx = 1e9; if (!sy) ty = 1e9; if (!sz) tz = 1e9;
    while (t <= max) { const v = this.at(x, y, z); if (v && (wet || v !== WATER)) return { x, y, z, n, d: t, v }; if (tx < ty && tx < tz) { x += sx; t = tx; tx += ix; n = [-sx, 0, 0]; } else if (ty < tz) { y += sy; t = ty; ty += iy; n = [0, -sy, 0]; } else { z += sz; t = tz; tz += iz; n = [0, 0, -sz]; } } return null; }
}
