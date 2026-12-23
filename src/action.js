// RUNO Blockpur in 3D: a little block island. Walk your character around (WASD / stick), jump (space / button), turn
// the camera by dragging. Break blocks (left click, or tap in "ভাঙো" mode) to collect them, and place the block you
// picked in the bar below (right click, or tap in "বসাও" mode). The quest: gather wood and stone, then build. The other
// RUNO characters are on the island doing the same; finish your quest first to win.
import * as THREE from 'three';
import { createAct, bn, outline, lam, dir } from './act.js';
import { hero } from './hero.js';

const X = 44, Y = 22, Z = 44;
const TYPES = [null, { name: 'ঘাস', top: '#6cc04a', side: '#8b5a2b', edge: '#6cc04a' }, { name: 'মাটি', top: '#8b5a2b' }, { name: 'পাথর', top: '#8f939b' }, { name: 'কাঠ', top: '#c9a36b', side: '#7a5232', log: 1 }, { name: 'পাতা', top: '#3f9a4a', leaf: 1 }, { name: 'বালি', top: '#e8d79a' }, { name: 'তক্তা', top: '#c98f4f', plank: 1 }, { name: 'কাচ', top: '#bfe8ff', glass: 1 }];
const GRASS = 1, DIRT = 2, STONE = 3, WOOD = 4, LEAF = 5, SAND = 6;
function tex(t, face) {
  const k = document.createElement('canvas'); k.width = k.height = 16; const g = k.getContext('2d'), base = face === 'side' && t.side ? t.side : t.top, c = new THREE.Color(base);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = (Math.sin(x * 12.9898 + y * 78.233 + base.length) * 43758.5453) % 1, d = .82 + Math.abs(v) * .3; g.fillStyle = `rgb(${c.r * 255 * d | 0},${c.g * 255 * d | 0},${c.b * 255 * d | 0})`; g.fillRect(x, y, 1, 1); }
  if (face === 'side' && t.edge) { g.fillStyle = t.edge; g.fillRect(0, 0, 16, 4); for (let x = 0; x < 16; x += 2) g.fillRect(x, 4, 1, 1 + (x * 7) % 3); }
  if (t.log && face === 'top') { g.strokeStyle = '#7a5232'; g.lineWidth = 1; g.strokeRect(2.5, 2.5, 11, 11); g.strokeRect(5.5, 5.5, 5, 5); }
  if (t.log && face === 'side') { g.fillStyle = '#5e3e22'; for (let x = 1; x < 16; x += 4) g.fillRect(x, 0, 1, 16); }
  if (t.plank) { g.fillStyle = '#8a5a2a'; for (let y = 3; y < 16; y += 4) g.fillRect(0, y, 16, 1); }
  if (t.glass) { g.clearRect(2, 2, 12, 12); g.fillStyle = '#ffffff88'; g.fillRect(4, 4, 2, 5); }
  if (t.leaf) { g.fillStyle = '#2f7d3c'; for (let i = 0; i < 30; i++) g.fillRect((i * 7) % 16, (i * 11) % 16, 2, 2); }
  const T = new THREE.CanvasTexture(k); T.magFilter = THREE.NearestFilter; T.minFilter = THREE.NearestFilter; T.colorSpace = THREE.SRGBColorSpace; return T;
}
export function start(o) {
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches, quick = o.rules === 'quick';
  const A = createAct({ back: o.back, sfx: o.sfx, bg: '#9ad7ff', fog: [30, 90], buttons: [{ id: 'jump', label: 'লাফ', cls: 'green' }, { id: 'tool', label: 'ভাঙো', cls: 'red' }], help: touch ? 'স্টিক: হাঁটো · স্ক্রিন টেনে ক্যামেরা ঘোরাও · ব্লকে ট্যাপ: ভাঙো/বসাও' : 'WASD হাঁটো · স্পেস লাফ · বাঁ-ক্লিক ভাঙো · ডান-ক্লিক বসাও · টেনে ক্যামেরা ঘোরাও · ১-৮ ব্লক' });
  const { scene, camera, input } = A;
  // ---- the world
  const grid = new Uint8Array(X * Y * Z), at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z) ? 0 : grid[x + X * (y + Y * z)], put = (x, y, z, v) => { if (x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z) grid[x + X * (y + Y * z)] = v; };
  const solid = (x, y, z) => { const v = at(Math.floor(x), Math.floor(y), Math.floor(z)); return v && v !== LEAF ? true : v === LEAF; };
  function makeWorld() {
    grid.fill(0); const seed = Math.random() * 100;
    const hgt = (x, z) => { const cx = x - X / 2, cz = z - Z / 2, r = Math.hypot(cx, cz) / (X / 2); return Math.floor(7 + Math.sin(x * .21 + seed) * 1.6 + Math.cos(z * .17 + seed * 2) * 1.6 + Math.sin((x + z) * .09 + seed) * 1.6 - Math.max(0, r - .78) * 26); };
    for (let x = 0; x < X; x++) for (let z = 0; z < Z; z++) { const h = hgt(x, z); for (let y = 0; y <= Math.min(Y - 1, h); y++) put(x, y, z, y === h ? (h <= 3 ? SAND : GRASS) : y > h - 3 ? DIRT : STONE); }
    for (let k = 0; k < 26; k++) { const x = 3 + Math.floor(Math.random() * (X - 6)), z = 3 + Math.floor(Math.random() * (Z - 6)); let h = Y - 1; while (h > 0 && !at(x, h, z)) h--; if (at(x, h, z) !== GRASS || Math.hypot(x - X / 2, z - Z / 2) < 4) continue; const th = 4 + Math.floor(Math.random() * 2); for (let y = 1; y <= th; y++) put(x, h + y, z, WOOD); for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) for (let dy = th - 1; dy <= th + 1; dy++) if (!at(x + dx, h + dy, z + dz) && Math.abs(dx) + Math.abs(dz) + Math.max(0, dy - th) * 2 < 4) put(x + dx, h + dy, z + dz, LEAF); }
    for (let k = 0; k < 10; k++) { const x = 4 + Math.floor(Math.random() * (X - 8)), z = 4 + Math.floor(Math.random() * (Z - 8)); let h = Y - 1; while (h > 0 && !at(x, h, z)) h--; if (h > 3) for (const [dx, dz, dy] of [[0, 0, 1], [1, 0, 1], [0, 1, 1], [0, 0, 2]]) put(x + dx, h + dy, z + dz, STONE); }
  }
  const box = new THREE.BoxGeometry(1, 1, 1), mats = TYPES.map(t => t && (() => { const s = new THREE.MeshLambertMaterial({ map: tex(t, 'side'), transparent: !!t.glass || !!t.leaf, alphaTest: t.leaf ? 0 : 0 }), tp = new THREE.MeshLambertMaterial({ map: tex(t, 'top'), transparent: !!t.glass }), bt = t.edge ? new THREE.MeshLambertMaterial({ map: tex(TYPES[DIRT], 'top') }) : tp; return [s, s, tp, bt, s, s]; })());
  const meshes = []; const m4 = new THREE.Matrix4();
  function rebuild() {
    const lists = TYPES.map(() => []);
    for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) { const v = grid[x + X * (y + Y * z)]; if (!v) continue; const open = n => !n || n === LEAF || n === 8; if (open(at(x + 1, y, z)) || open(at(x - 1, y, z)) || open(at(x, y + 1, z)) || open(at(x, y - 1, z)) || open(at(x, y, z + 1)) || open(at(x, y, z - 1)) || y === 0) lists[v].push(x, y, z); }
    lists.forEach((l, v) => { if (!v) return; let m = meshes[v]; const n = l.length / 3; if (!m || m.userData.cap < n) { if (m) { scene.remove(m); m.dispose(); } m = new THREE.InstancedMesh(box, mats[v], Math.max(64, Math.ceil(n * 1.3))); m.userData.cap = Math.max(64, Math.ceil(n * 1.3)); m.castShadow = v !== 8; m.receiveShadow = true; m.userData.v = v; meshes[v] = m; scene.add(m); }
      for (let i = 0; i < n; i++) { m4.makeTranslation(l[i * 3] + .5, l[i * 3 + 1] + .5, l[i * 3 + 2] + .5); m.setMatrixAt(i, m4); } m.count = n; m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); });
  }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshLambertMaterial({ color: '#3a8fd0', transparent: true, opacity: .85 })); water.rotation.x = -Math.PI / 2; water.position.set(X / 2, 2.6, Z / 2); scene.add(water);
  const cursor = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: '#ffffff' })); scene.add(cursor);
  // ---- player and rivals
  const me = hero(o.char, { scale: .78 }); scene.add(me);
  const n = Math.max(2, o.mode | 0), rivals = o.bots.slice(0, n - 1).map(c => { const h = hero(c, { scale: .78 }); scene.add(h); return { h, name: o.botName(c), prog: 0, rate: (quick ? .2 : .14) * (.8 + Math.random() * .45), x: 0, z: 0, tx: 0, tz: 0, wait: 0 }; });
  const GOAL = quick ? { wood: 6, stone: 6, build: 12 } : { wood: 10, stone: 10, build: 20 }, TOTAL = GOAL.wood + GOAL.stone + GOAL.build;
  let P, yaw, pitch, inv, sel, tool, quest, over, started, t0, swingT, parts = [];
  const ground = (x, z) => { let h = Y - 1; while (h > 0 && !at(Math.floor(x), h, Math.floor(z))) h--; return h + 1; };
  function reset() {
    makeWorld(); rebuild(); P = { x: X / 2 + .5, y: ground(X / 2, Z / 2) + .01, z: Z / 2 + .5, vy: 0, face: 0 }; yaw = Math.PI; pitch = .55; inv = Array(TYPES.length).fill(0); inv[7] = quick ? 6 : 4; sel = 7; tool = 'mine'; quest = { wood: 0, stone: 0, build: 0 }; over = false; started = false; t0 = 0; swingT = 0;
    rivals.forEach(r => { r.prog = 0; r.x = X / 2 + (Math.random() - .5) * 20; r.z = Z / 2 + (Math.random() - .5) * 20; r.tx = r.x; r.tz = r.z; });
    bar(); A.countdown().then(() => { started = true; A.toast(`কাজ: ${bn(GOAL.wood)} কাঠ আর ${bn(GOAL.stone)} পাথর জোগাড়, তারপর ${bn(GOAL.build)}টা ব্লক বসাও`, 4200); });
  }
  // ---- hotbar
  const hb = document.createElement('div'); hb.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);bottom:' + (touch ? '186px' : '58px') + ';display:flex;gap:6px;z-index:3;padding:6px;border-radius:16px;background:#0a0810cc';
  A.el.append(hb);
  function bar() { hb.replaceChildren(...TYPES.map((t, v) => { if (!t || v === GRASS) return null; const b = document.createElement('button'); b.type = 'button'; b.style.cssText = `width:${touch ? 42 : 52}px;height:${touch ? 42 : 52}px;border-radius:10px;border:3px solid ${v === sel ? '#ffd84a' : '#17161a'};background:${t.side || t.top};color:#fff;font:700 14px "Anek Bangla";text-shadow:0 1px 2px #000;position:relative;opacity:${inv[v] ? 1 : .45}`; b.textContent = bn(inv[v]); b.title = t.name; b.onpointerdown = e => { e.stopPropagation(); sel = v; bar(); }; return b; }).filter(Boolean)); }
  // ---- voxel ray (DDA)
  function ray(o3, d, max = 7) { let x = Math.floor(o3.x), y = Math.floor(o3.y), z = Math.floor(o3.z); const sx = Math.sign(d.x), sy = Math.sign(d.y), sz = Math.sign(d.z), tdx = Math.abs(1 / d.x), tdy = Math.abs(1 / d.y), tdz = Math.abs(1 / d.z);
    let tx = ((sx > 0 ? x + 1 - o3.x : o3.x - x)) * tdx, ty = ((sy > 0 ? y + 1 - o3.y : o3.y - y)) * tdy, tz = ((sz > 0 ? z + 1 - o3.z : o3.z - z)) * tdz, face = [0, 0, 0], t = 0;
    while (t < max) { if (at(x, y, z)) return { x, y, z, face }; if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; face = [-sx, 0, 0]; } else if (ty < tz) { y += sy; t = ty; ty += tdy; face = [0, -sy, 0]; } else { z += sz; t = tz; tz += tdz; face = [0, 0, -sz]; } }
    return null; }
  const rc = new THREE.Raycaster();
  function pick(sx, sy) { rc.setFromCamera(new THREE.Vector2(sx, sy), camera); const h = ray(rc.ray.origin, rc.ray.direction, 18); if (!h) return null; const d = Math.hypot(h.x + .5 - P.x, h.y + .5 - (P.y + 1), h.z + .5 - P.z); return d < 6.5 ? h : null; }
  function burst(x, y, z, v) { const m = lam(TYPES[v].side || TYPES[v].top); for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.18, .18, .18), m); c.position.set(x + .5, y + .5, z + .5); c.userData.v = new THREE.Vector3((Math.random() - .5) * 5, 3 + Math.random() * 3, (Math.random() - .5) * 5); c.userData.t = .7; scene.add(c); parts.push(c); } }
  function act(h, mode) {
    if (!h || over || !started) return; swingT = .3;
    if (mode === 'mine') { const v = at(h.x, h.y, h.z); if (h.y === 0) return A.toast('নিচের স্তর ভাঙা যায় না', 900); put(h.x, h.y, h.z, 0); const got = v === GRASS ? DIRT : v; inv[got]++; burst(h.x, h.y, h.z, v); o.sfx?.card?.();
      if (v === WOOD && quest.wood < GOAL.wood) quest.wood++; if (v === STONE && quest.stone < GOAL.stone) quest.stone++;
      if (v === WOOD && Math.random() < .5) { inv[7] += 2; A.toast('কাঠ থেকে ২টা তক্তা!', 900); } }
    else { const x = h.x + h.face[0], y = h.y + h.face[1], z = h.z + h.face[2]; if (!inv[sel]) return A.toast(`${TYPES[sel].name} নেই: আগে ভেঙে জোগাড় করো`, 1200); if (at(x, y, z) || y >= Y) return;
      if (Math.abs(x + .5 - P.x) < .8 && Math.abs(z + .5 - P.z) < .8 && y >= Math.floor(P.y) - 0 && y <= Math.floor(P.y) + 1) return; put(x, y, z, sel); inv[sel]--; o.sfx?.tick?.();
      if (quest.wood >= GOAL.wood && quest.stone >= GOAL.stone) quest.build++; else A.toast('আগে কাঠ আর পাথর জোগাড় শেষ করো, তারপর বানানো গোনা হবে', 1500); }
    rebuild(); bar(); check();
  }
  const done = () => Math.min(GOAL.wood, quest.wood) + Math.min(GOAL.stone, quest.stone) + Math.min(GOAL.build, quest.build);
  function check() { if (!over && done() >= TOTAL) finish(true); }
  function finish(win) { over = true; A.big(win ? 'বানানো শেষ!' : 'হেরে গেলে!', 1100); const rows = [[o.name || 'তুমি', bn(Math.round(done() / TOTAL * 100)) + '%'], ...rivals.map(r => [r.name, bn(Math.round(Math.min(1, r.prog / TOTAL) * 100)) + '%'])].sort((a, b) => parseInt(b[1].replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d))) - parseInt(a[1].replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d))));
    setTimeout(() => A.result({ title: win ? 'তুমি সবার আগে বানালে!' : 'অন্য কেউ আগে বানিয়ে ফেলল', win, rows: [['সময়', bn(Math.round(t0)) + ' সেকেন্ড'], ...rows], again: () => { reset(); } }), 1200); }
  // ---- pointer: drag turns the camera, a click/tap acts on the block under it
  let drag = null;
  A.el.querySelector('canvas.view').addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0, b: e.button }; });
  const onMove = e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; if (drag.moved > 8) { yaw -= dx * .006; pitch = Math.max(.15, Math.min(1.2, pitch + dy * .004)); } };
  const onUp = e => { if (!drag) return; const d = drag; drag = null; if (d.moved > 8 || !e.target.closest?.('#act')) return; if (e.target.tagName === 'BUTTON') return; const h = pick(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); act(h, touch ? tool : d.b === 2 ? 'place' : 'mine'); };
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp);
  // ---- frame
  A.loop((dt, T) => {
    if (input.pressed.tool) { tool = tool === 'mine' ? 'place' : 'mine'; A.el.querySelectorAll('.a-btns button')[1].textContent = tool === 'mine' ? 'ভাঙো' : 'বসাও'; A.el.querySelectorAll('.a-btns button')[1].className = tool === 'mine' ? 'red' : 'blue'; }
    for (let k = 1; k <= 8; k++) if (input.pressed[String(k)]) { const v = [0, 2, 3, 4, 5, 6, 7, 8][k - 1] || 2; sel = v; bar(); }
    if (started && !over) t0 += dt;
    // walk relative to the camera
    const d = dir(input), fx = -Math.sin(yaw), fz = -Math.cos(yaw), mvx = (fx * d.y - fz * d.x), mvz = (fz * d.y + fx * d.x), sp = started && !over ? 4.6 : 0, mag = Math.min(1, Math.hypot(d.x, d.y));
    if (mag > .1) P.face = Math.atan2(mvx, mvz);
    const tryMove = (nx, nz) => { const r = .3, y0 = P.y + .05; for (const [ox, oz] of [[-r, -r], [r, -r], [-r, r], [r, r]]) for (const yy of [y0, y0 + 1]) if (solid(nx + ox, yy, nz + oz)) return false; return true; };
    const nx = P.x + mvx * sp * dt, nz = P.z + mvz * sp * dt; let blocked = false;
    if (tryMove(nx, P.z)) P.x = nx; else blocked = true; if (tryMove(P.x, nz)) P.z = nz; else blocked = true;
    P.x = Math.max(.4, Math.min(X - .4, P.x)); P.z = Math.max(.4, Math.min(Z - .4, P.z));
    const onGround = solid(P.x, P.y - .05, P.z);
    if (onGround && (input.pressed[' '] || input.pressed.jump || (blocked && mag > .3 && touch))) P.vy = 7.2;
    P.vy -= 22 * dt; let ny = P.y + P.vy * dt; if (P.vy < 0 && solid(P.x, ny, P.z)) { ny = Math.floor(ny) + 1; P.vy = 0; } if (P.vy > 0 && solid(P.x, ny + 1.6, P.z)) { P.vy = 0; ny = P.y; } P.y = ny; if (P.y < -5) { P.y = ground(P.x, P.z) + 2; }
    me.position.set(P.x, P.y, P.z); me.rotation.y += Math.atan2(Math.sin(P.face - me.rotation.y), Math.cos(P.face - me.rotation.y)) * Math.min(1, dt * 12);
    swingT -= dt; me.pose(swingT > 0 ? 'mine' : !onGround ? 'jump' : mag > .1 && sp ? 'run' : 'idle', T, .9);
    // rivals wander, chop and build (their progress is shown in the panel)
    for (const r of rivals) { if (started && !over) { r.prog += r.rate * dt; if (r.prog >= TOTAL) finish(false); }
      const ddx = r.tx - r.x, ddz = r.tz - r.z, dd = Math.hypot(ddx, ddz); if (dd > .3 && r.wait <= 0) { r.x += ddx / dd * 3 * dt; r.z += ddz / dd * 3 * dt; r.h.rotation.y = Math.atan2(ddx, ddz); r.h.pose('run', T, .8); } else { if (r.wait <= 0) r.wait = 2 + Math.random() * 3; r.wait -= dt; r.h.pose('mine', T); if (r.wait <= 0) { r.tx = Math.max(2, Math.min(X - 2, r.x + (Math.random() - .5) * 16)); r.tz = Math.max(2, Math.min(Z - 2, r.z + (Math.random() - .5) * 16)); } }
      r.h.position.set(r.x, ground(r.x, r.z), r.z); }
    // particles
    parts = parts.filter(c => { c.userData.t -= dt; c.userData.v.y -= 15 * dt; c.position.addScaledVector(c.userData.v, dt); c.rotation.x += dt * 8; if (c.userData.t <= 0) { scene.remove(c); return false; } return true; });
    // camera orbit
    let dist = innerWidth / innerHeight < .9 ? 8.5 : 7; const eye = new THREE.Vector3(P.x, P.y + 1.2, P.z), back = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    for (let t = .6; t < dist; t += .2) { const q = eye.clone().addScaledVector(back, t); if (at(Math.floor(q.x), Math.floor(q.y), Math.floor(q.z))) { dist = Math.max(1.2, t - .35); break; } } // keep the camera out of blocks
    camera.position.copy(eye).addScaledVector(back, dist); camera.lookAt(eye);
    A.sun.position.set(P.x + 15, 40, P.z + 10); A.sun.target.position.set(P.x, 0, P.z);
    // the block under the pointer (PC) or in front (phone)
    const h = input.mouse.on ? pick(input.mouse.x, input.mouse.y) : pick(0, -.1); cursor.visible = !!h; if (h) cursor.position.set(h.x + .5, h.y + .5, h.z + .5);
    const q = (a, b) => `${bn(Math.min(a, b))}/${bn(b)}`;
    A.hud(`<b>কাঠ <i>${q(quest.wood, GOAL.wood)}</i></b><b>পাথর <i>${q(quest.stone, GOAL.stone)}</i></b><b>বানানো <i>${q(quest.build, GOAL.build)}</i></b>${rivals.map(r => `<b>${r.name} <i>${bn(Math.round(Math.min(1, r.prog / TOTAL) * 100))}%</i></b>`).join('')}<b>তুমি <i>${bn(Math.round(done() / TOTAL * 100))}%</i></b>`);
  });
  reset();
  return { stop: () => { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); A.stop(); } };
}
