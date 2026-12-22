// What RUNO Blockpur shows: your bag, your pickaxe, how far your house is, and buttons to stay, dig, craft, build or end the turn
import { BLOCKS, TOOLS } from './engine.js';
import { COL } from './board.js';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), CN = ['লাল', 'নীল', 'সবুজ', 'হলুদ'];
const KN = { wood: 'কাঠ', stone: 'পাথর', iron: 'লোহা', gem: 'রত্ন' };
const list = o => Object.entries(o).filter(([, v]) => v > 0).map(([k, v]) => `${KN[k]} ${bn(v)}`).join(', ') || 'কিছু নেই';
export default {
  tapRolls: false,
  badge: (G, p) => { const [a, b] = G.progress(p); return `${bn(a)}/${bn(b)}`; },
  made: (G, p) => { const [a] = G.progress(p); return a > 0 && a === Math.max(...[...Array(G.n).keys()].map(q => G.progress(q)[0])); },
  color: (G, p) => COL[p],
  status(G, p, me, on) { if (on && !G.over) return G.phase === 'move' ? 'হাঁটছে' : 'কাজ করছে'; return TOOLS[G.tool[p]].name; },
  score(G, name, me) {
    const [a, b] = G.progress(me), next = TOOLS[G.tool[me] + 1], need = Object.entries(G.need).map(([k, v]) => `${KN[k]} ${bn(Math.min(G.house[me][k], v))}/${bn(v)}`).join(' · ');
    let h = `<b>রাউন্ড ${bn(Math.min(G.round, G.rounds))}/${bn(G.rounds)}</b> · তুমি (${CN[me]}): ${TOOLS[G.tool[me]].name}<br>ঝুলিতে: ${list(G.bag[me])}<br>বাড়ি ${bn(a)}/${bn(b)}: ${need}`;
    if (next) h += `<br>পরের গাঁইতি: ${next.name} (${list(next.cost)})`;
    if (!G.over && G.turn === me) h += G.phase === 'move' ? '<br>জ্বলজ্বলে ঘরে হাঁটো (দুই ঘর পর্যন্ত), বা এখানেই থাকো' : '<br>লাল দাগের স্তূপ ছুঁয়ে খোঁড়ো, বা নিচের বোতাম';
    return h;
  },
  buttons(G, me) {
    if (G.over || G.turn !== me) return [];
    if (G.phase === 'move') return [{ label: 'এখানেই থাকো', a: { t: 'go', to: G.pos[me] }, cls: 'alt' }];
    const b = [], seen = new Set();
    for (const i of G.near(me)) { if (!G.canMine(me, i)) continue; const k = G.top(i); if (seen.has(k)) continue; seen.add(k); b.push({ html: `খোঁড়ো: ${BLOCKS[k].name}<small>${G.mineNeed(me, i) <= 1 ? 'সহজ' : bn(G.mineNeed(me, i)) + '+ লাগবে'}</small>`, a: { t: 'mine', at: i }, cls: k === 'gem' || k === 'iron' ? 'red' : '' }); }
    if (G.canCraft(me)) b.push({ html: `বানাও<small>${TOOLS[G.tool[me] + 1].name}</small>`, a: { t: 'craft' }, cls: 'green' });
    if (G.buildable(me).length) b.push({ label: 'বাড়ি গড়ো', a: { t: 'build' }, cls: 'green' });
    b.push({ label: 'পালা শেষ', a: { t: 'rest' }, cls: 'alt' });
    return b;
  },
  botWait: () => 600,
  why: () => 'এখন তোমার পালা নয়',
  async show(ctx, p, a, res) {
    const { sfx } = ctx; if (!res) return;
    if (res.t === 'go') sfx.tick();
    else if (res.t === 'mine') { if (res.ok) { sfx.play(); if (res.block === 'gem') { sfx.special(); ctx.burst('রত্ন!', '#3fe0d0'); ctx.say(p, 'রত্ন পেয়েছি!', 'joy'); } else if (res.block === 'iron') ctx.say(p, 'লোহা!', 'joy'); else if (res.block === 'dirt') ctx.say(p, 'মাটি সরালাম', ''); } else { sfx.no(); ctx.say(p, `${bn(res.die)}? শক্ত ${BLOCKS[res.block].name}!`, 'cry'); } }
    else if (res.t === 'craft') { sfx.special(); ctx.say(p, `${TOOLS[res.tool].name} বানালাম!`, 'joy'); }
    else if (res.t === 'build') { sfx.special(); ctx.toast(`${ctx.name(p)} বাড়িতে ${bn(res.put.length)}টা ব্লক বসাল`); if (res.end) ctx.burst('বাড়ি তৈরি!', COL[p]); }
    else if (res.t === 'rest') ctx.say(p, 'একটু জিরিয়ে নিই', '');
    await ctx.sleep(120);
  },
  end(G) { const rows = [...Array(G.n).keys()].sort((a, b) => (G.winners.includes(b) - G.winners.includes(a)) || G.progress(b)[0] - G.progress(a)[0]).map(p => { const [x, y] = G.progress(p); return [p, G.winners.includes(p) ? 'জয়ী' : `বাড়ি ${bn(x)}/${bn(y)}`, `${bn(G.mined[p])} ব্লক খোঁড়া · ${TOOLS[G.tool[p]].name}`]; }); return { rows, goal: 'সবার আগে নিজের বাড়ি গড়ো' }; },
};
