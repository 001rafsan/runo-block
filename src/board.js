// The Blockpur map on the table: a 6x6 field of block stacks (grass and dirt on top, wood, stone, iron and gems below),
// a little house growing beside every home corner, and a pawn for each player standing on top of the blocks.
// Tap a glowing square to walk there, then tap a marked stack to dig its top block.
import { THREE, PI, V, INK, ink, lights, slab, piece, clock, hop, pulse, boardRoot, hit, sign, inkText, rr, canvas, die as makeDie } from './kit3d.js';
import { toTexture } from './cards.js';
import { L } from './scene.js';

export const COL = ['#e5233a', '#1f78e0', '#1a9c48', '#f2b705'];
const W = 5.5, TS = .64, LH = .13, CS = TS * .9;
// simple pixel textures for each kind of block (our own look: speckled squares with a dark rim)
const LOOK = { dirt: ['#8a5a32', '#6d4424', '#a7703f'], grass: ['#5fae3a', '#4a8f2c', '#7cc84f'], wood: ['#9c6b34', '#7a4f22', '#b98445'], stone: ['#8d9196', '#6f7378', '#a9adb2'], iron: ['#8d9196', '#6f7378', '#e2b08a'], gem: ['#6f7378', '#5a5e63', '#3fe0d0'] };
function tex(kind, seed = 1) {
  const [k, g] = canvas(64), [base, dark, spot] = LOOK[kind]; g.fillStyle = base; g.fillRect(0, 0, 64, 64);
  let s = seed * 97; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < .5 ? dark : base; g.fillRect(Math.floor(r() * 8) * 8, Math.floor(r() * 8) * 8, 8, 8); }
  if (kind === 'wood') { g.fillStyle = dark; for (let x = 4; x < 64; x += 16) g.fillRect(x, 0, 4, 64); }
  if (kind === 'iron' || kind === 'gem') for (let i = 0; i < 6; i++) { g.fillStyle = spot; const x = 6 + Math.floor(r() * 6) * 9, y = 6 + Math.floor(r() * 6) * 9; g.fillRect(x, y, 9, 9); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, 3, 3); }
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 4; g.strokeRect(2, 2, 60, 60);
  const t = toTexture(k); t.magFilter = THREE.NearestFilter; return t;
}
const MAT = {}; for (const k of Object.keys(LOOK)) MAT[k] = new THREE.MeshLambertMaterial({ map: tex(k, k.length + 3) });
const TOP = { dirt: [MAT.dirt, MAT.dirt, MAT.grass, MAT.dirt, MAT.dirt, MAT.dirt] }; // dirt has grass on top
const mat = k => TOP[k] || MAT[k];
const cube = new THREE.BoxGeometry(CS, LH, CS), cubeO = new THREE.BoxGeometry(CS * 1.04, LH * 1.04, CS * 1.04);
const small = new THREE.BoxGeometry(.15, .15, .15);

export function createBoard({ scene, camera }) {
  lights(scene);
  const root = boardRoot(scene, .25), C = clock();
  let S = 6; const at = i => V((i % S - (S - 1) / 2) * TS, .13, (Math.floor(i / S) - (S - 1) / 2) * TS);
  const paint = (g, w, h) => { g.fillStyle = '#4f8a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.06)'; g.fillRect((i * 131) % w, (i * 71) % h, 16, 16); } inkText(g, 'BLOCKPUR', w / 2, h * .045, 40, '#ffe14a'); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10); };
  slab(root, W, W, paint, { edge: '#2e4a1f' });
  const grid = new THREE.Group(); root.add(grid);
  const cols = [], marks = [], aims = [];
  for (let i = 0; i < 64; i++) {
    const c = new THREE.Group(); c.visible = false; grid.add(c); cols.push(c);
    const m = new THREE.Mesh(new THREE.RingGeometry(.16, .24, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#fff36a', transparent: true, opacity: .95, depthWrite: false })); m.visible = false; grid.add(m); marks.push(m);
    const a = new THREE.Mesh(new THREE.BoxGeometry(CS * 1.1, .02, CS * 1.1), new THREE.MeshBasicMaterial({ color: '#ff4040', transparent: true, opacity: .55, depthWrite: false })); a.visible = false; grid.add(a); aims.push(a);
  }
  // one little house per home, built from small blocks just outside the field corner
  const houses = COL.map(() => { const h = new THREE.Group(); root.add(h); return h; });
  const men = COL.map(c => { const o = piece(c, 'pawn', { scale: .6 }); root.add(o); return o; });
  const tags = COL.map(() => { const s = sign(() => {}, { w: .5, h: .24, px: 160 }); root.add(s); return s; });
  const dice = makeDie(root, C, { size: .3 }); dice.mesh.position.set(0, .3, 2.5);
  let state = null, me = 0, on = false, shown = [], built = '';
  const height = (G, i) => G.stack[i].length;
  const topY = (G, i) => .15 + height(G, i) * LH;
  const spot = (G, p) => at(G.pos[p]).setY(topY(G, G.pos[p]));
  function stacks(G) {
    const key = G.stack.map(s => s.join(',')).join('|'); if (key === built) return; built = key;
    for (let i = 0; i < 64; i++) { const c = cols[i]; c.clear(); c.visible = i < S * S; if (!c.visible) continue;
      const base = new THREE.Mesh(new THREE.BoxGeometry(TS * .96, .03, TS * .96), new THREE.MeshLambertMaterial({ color: G.homes.includes(i) ? '#d8c08a' : '#3c6e2c' })); base.position.copy(at(i)).setY(.15); c.add(base);
      G.stack[i].forEach((k, j) => { const b = new THREE.Mesh(cube, mat(k)), o = new THREE.Mesh(cubeO, ink); b.add(o); b.position.copy(at(i)).setY(.15 + LH / 2 + j * LH + .015); c.add(b); }); }
  }
  const out = (G, p) => { const h = at(G.homes[p]); return V(h.x + Math.sign(h.x) * .55, .13, h.z + Math.sign(h.z) * .55); };
  function house(G, p) {
    const h = houses[p]; h.visible = p < G.n; if (!h.visible) return; const order = ['stone', 'wood', 'iron', 'gem'], put = [];
    for (const k of order) for (let j = 0; j < Math.min(G.house[p][k], G.need[k] || 0); j++) put.push(k);
    const key = put.join() + (G.done(p) ? '!' : ''); if (h.userData.key === key) return; h.userData.key = key; h.clear();
    const o = out(G, p); h.position.copy(o);
    const [got, tot] = G.progress(p);
    const plot = new THREE.Mesh(new THREE.BoxGeometry(.5, .02, .5), new THREE.MeshLambertMaterial({ color: COL[p] })); plot.position.y = .01; h.add(plot);
    put.forEach((k, j) => { const b = new THREE.Mesh(small, mat(k)); b.add(new THREE.Mesh(small, ink)); b.children[0].scale.setScalar(1.08); b.position.set((j % 3 - 1) * .155, .09 + Math.floor(j / 3) * .155, 0); h.add(b); });
    for (let j = put.length; j < tot; j++) { const g = new THREE.Mesh(small, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .18, depthWrite: false })); g.position.set((j % 3 - 1) * .155, .09 + Math.floor(j / 3) * .155, 0); h.add(g); }
    if (G.done(p)) { const roof = new THREE.Mesh(new THREE.ConeGeometry(.36, .26, 4).rotateY(PI / 4), new THREE.MeshLambertMaterial({ color: COL[p] })); roof.position.y = .09 + Math.ceil(tot / 3) * .155 + .05; h.add(roof); }
    h.rotation.y = Math.atan2(-o.x, -o.z);
    h.userData.slot = j => h.localToWorld(V((j % 3 - 1) * .155, .09 + Math.floor(j / 3) * .155, 0)); h.userData.count = got;
  }
  const PICK = ['✋', '⛏১', '⛏২', '⛏৩'];
  function tag(G, p) { const key = G.tool[p] + ''; if (shown[p] === key) return; shown[p] = key; tags[p].userData.redraw((g, w, h) => { g.fillStyle = '#fff'; rr(g, 5, 5, w - 10, h - 10, 18); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); inkText(g, PICK[G.tool[p]], w / 2, h / 2 + 2, 42, COL[p], '"Anek Bangla","Hind Siliguri",sans-serif'); }); }
  function place(G) {
    S = G.S; stacks(G);
    for (let p = 0; p < 4; p++) { const o = men[p]; o.visible = p < G.n; tags[p].visible = p < G.n; house(G, p); if (p >= G.n) continue; o.position.copy(spot(G, p)); tag(G, p); tags[p].position.copy(o.position).setY(o.position.y + .6); }
  }
  function glow() {
    const G = state, can = on && G && !G.over && G.turn === me; marks.forEach(m => { m.visible = false; }); aims.forEach(a => { a.visible = false; }); men.forEach(o => { o.userData.ring.visible = false; });
    if (!G || G.over) return; men[G.turn].userData.ring.visible = true;
    if (!can) return;
    if (G.phase === 'move') G.reach(me).forEach(i => { marks[i].visible = true; marks[i].position.copy(at(i)).setY(topY(G, i) + .02); });
    else G.near(me).filter(i => G.canMine(me, i)).forEach(i => { aims[i].visible = true; aims[i].position.copy(at(i)).setY(topY(G, i) + .02); });
  }
  function under(G, x, y) { const i = hit(camera, cols.slice(0, S * S), x, y); return i; }
  return {
    root,
    async sync(G, viewer, { instant = false, res } = {}) {
      me = viewer; root.rotation.y = [PI / 2, -PI / 2, PI, 0][me] ?? 0; // your own home corner is always the near-left one
      if (!instant && res && state) {
        const p = state.turn;
        if (res.t === 'go' && res.to !== res.from) { place(state); await hop(C, men[p], at(res.to).setY(topY(G, res.to)), { h: .4, dur: .4 }); }
        else if (res.t === 'mine') {
          const i = res.at, j = state.stack[i].length - 1;
          if (res.ok) { const b = new THREE.Mesh(cube, mat(res.block)); b.add(new THREE.Mesh(cubeO, ink)); b.position.copy(at(i)).setY(.15 + LH / 2 + j * LH + .015); root.add(b);
            state = G; place(G); const a = b.position.clone(), m = men[p].position.clone().setY(men[p].position.y + .5);
            await C.tween(.45, e => { b.position.lerpVectors(a, m, e); b.position.y += Math.sin(PI * e) * .4; b.rotation.y = e * PI; b.scale.setScalar(1 - e * .7); }); root.remove(b); }
          else { const c = cols[i], x = c.position.x; await C.tween(.35, e => { c.position.x = x + Math.sin(e * PI * 8) * .025 * (1 - e); }); c.position.x = x; }
        }
        else if (res.t === 'craft') { const o = men[p]; await C.tween(.45, e => { o.rotation.y = e * PI * 2; o.scale.setScalar(.6 * (1 + Math.sin(e * PI) * .25)); }); o.rotation.y = 0; }
        else if (res.t === 'build') { const h = houses[p], from = men[p].position.clone().setY(men[p].position.y + .4), start = h.userData.count || 0;
          for (let j = 0; j < res.put.length; j++) { const k = res.put[j], b = new THREE.Mesh(small, mat(k)); b.add(new THREE.Mesh(small, ink)); b.children[0].scale.setScalar(1.08); root.add(b); const to = root.worldToLocal(h.userData.slot ? h.userData.slot(start + j) : h.position.clone());
            await C.tween(.28, e => { b.position.lerpVectors(from, to, e); b.position.y += Math.sin(PI * e) * .35; }); root.remove(b); } }
      }
      state = G; place(G); glow();
    },
    hilite(G, viewer, v) { me = viewer; state = G; on = v; glow(); },
    pick() { return null; },
    pointer(type, { x, y, G, can, choose }) {
      if (!can || !on || !G || G.over || G.turn !== me) return type === 'move' ? '' : false;
      const i = under(G, x, y); let a = null;
      if (i >= 0 && G.phase === 'move' && G.reach(me).includes(i)) a = { t: 'go', to: i };
      else if (i >= 0 && G.phase === 'act' && G.canMine(me, i)) a = { t: 'mine', at: i };
      if (type === 'move') return a ? (a.t === 'mine' ? 'crosshair' : 'pointer') : '';
      if (type !== 'down' || !a) return false; choose(a); return true;
    },
    screen(i, who) { const o = who != null ? men[who] : cols[i]; const w = (who != null ? o.getWorldPosition(V(0, 0, 0)) : root.localToWorld(state ? at(i).setY(topY(state, i)) : at(i))).project(camera); return [(w.x + 1) / 2 * innerWidth, (1 - w.y) / 2 * innerHeight]; },
    async roll(v, ms) { await dice.roll(v, ms); },
    show(v) { dice.show(v); },
    update(dt, T) { root.scale.setScalar(L.tall ? .86 : 1); root.position.z = L.tall ? -.5 : .25; C.update(dt); pulse(men, T); const inv = root.quaternion.clone().invert(); tags.forEach(s => s.quaternion.copy(inv).multiply(camera.quaternion)); const k = 1 + Math.sin(T * 6) * .12; marks.forEach(m => { if (m.visible) m.scale.set(k, 1, k); }); aims.forEach(a => { if (a.visible) a.material.opacity = .4 + Math.sin(T * 6) * .15; }); },
    clear() { on = false; glow(); },
  };
}
