# RUNO Blockpur (ব্লকপুর)

A 3D block world that opens straight from the menu, and a board game version of it on the RUNO table for online rooms.

**The 3D worlds**

- **Green Valley**: long grass, a river, a waterfall with a cave behind it, a village, woods and hills. Gather wood and stone,
  beat the guards of three places, bring back three shards of light, wake the portal and walk through it.
- **Purple Isles**: islands in the dark under a ringed planet. Break three crystals, the shield falls, and the keeper wakes.
- **Free Build**: the valley with every block in hand and flying; what you build stays on your device.
- **Placing blocks** works everywhere: nine places at the bottom, a bag with 52 kinds of blocks (`E`), right click puts a block where
  the white ghost shows, left click breaks, middle click takes the kind you look at, `Z` undoes. In the valley new blocks are made
  from what you gather. On phones a tap places and a long press breaks. `V` switches between your own eyes and the view from behind.
- Sword (three blows), dagger (strong from behind), bow, twin pistols, pick and blocks. Dodge with Q. Phones get a stick and buttons.

Everything in the worlds is made in code: the block pictures (`src/btex.js`), the land (`src/bgen.js`), the light through the
blocks (`src/bvox.js`), grass, water and skies (`src/blook.js`), figures and creatures (`src/bkit.js`), sounds (`src/bsound.js`).

**The board game (online rooms)**: mine, craft and build on a field of block stacks, as a board game on the RUNO table. 2, 3 or 4 players, each for themselves.
Against bots or online in rooms.

- Each turn: walk up to two squares (or stay), then one job: dig the top block of your square or one next to you (one die),
  craft a better pickaxe, or build at your home corner.
- Harder blocks need a better pickaxe and a higher roll: wood pickaxe for stone, stone pickaxe for iron, iron pickaxe for gems.
- Classic: house of 3 wood, 3 stone, 1 gem, 36 rounds. Quick: 2 wood, 2 stone, 1 iron, 28 rounds.
- First to finish their house wins; at the round limit, the furthest house wins.

Play: https://001rafsan.github.io/runo-block/

```
npm install
npm run dev
npm test
npm run deploy
```

The title font is Press Start 2P (SIL Open Font License, `public/fonts/title-LICENSE.txt`).
