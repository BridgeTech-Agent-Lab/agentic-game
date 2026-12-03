export const WIDTH = 960,
  HEIGHT = 540,
  GROUND = 448;
export const overlap = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const damageFor = (v) => (v < 3 ? 0 : 2 + v - 3);
export function collect(p, type) {
  if (type === "kebab") p.hp = Math.min(100, p.hp + 30);
  if (type === "vape") p.vapes++;
  if (type === "phone") p.guidance = true;
}
export const levels = [
  {
    name: "01 / AMBER ARCADE",
    subtitle: "Warm windows, restless streets.",
    width: 2380,
    shops: [
      "MOON NOODLES",
      "PAPER & PINE",
      "AFTER HOURS",
      "TINY REPAIRS",
      "AMBER ARCADE",
    ],
    platforms: [
      [340, 400, 90, 48],
      [640, 359, 130, 20],
      [1030, 391, 100, 57],
      [1460, 365, 140, 20],
      [1840, 402, 90, 46],
    ],
    items: [
      ["vape", 230, 420],
      ["vape", 390, 370],
      ["vape", 700, 329],
      ["phone", 880, 420],
      ["kebab", 1200, 420],
      ["vape", 1520, 335],
      ["kebab", 1960, 420],
    ],
    enemies: [
      [540, 490, 620],
      [1200, 1140, 1370],
      [1740, 1650, 1810],
    ],
  },
  {
    name: "02 / BLUE MARKET",
    subtitle: "Follow the lights through the market.",
    width: 2580,
    shops: [
      "BLUE MARKET",
      "ODD RECORDS",
      "NIGHT BLOOM",
      "SOUP SOCIAL",
      "THE CORNER",
    ],
    platforms: [
      [280, 400, 110, 48],
      [570, 350, 140, 20],
      [960, 390, 100, 58],
      [1330, 346, 160, 20],
      [1740, 392, 100, 56],
      [2070, 358, 130, 20],
    ],
    items: [
      ["phone", 200, 420],
      ["vape", 330, 370],
      ["kebab", 630, 320],
      ["vape", 1040, 360],
      ["vape", 1400, 316],
      ["kebab", 1850, 420],
      ["vape", 2130, 328],
    ],
    enemies: [
      [470, 410, 550],
      [830, 760, 920],
      [1200, 1120, 1280],
      [1600, 1510, 1720],
      [2260, 2220, 2400],
    ],
  },
  {
    name: "03 / LAST LIGHT",
    subtitle: "The station is just beyond the old arcade.",
    width: 2820,
    shops: [
      "LAST LIGHT",
      "LITTLE COMET",
      "MIDNIGHT DELI",
      "NOVA CINEMA",
      "STATION ROAD",
      "HOMEWARD",
    ],
    platforms: [
      [310, 390, 120, 58],
      [680, 350, 150, 20],
      [1080, 398, 100, 50],
      [1430, 355, 170, 20],
      [1900, 375, 200, 20],
      [2390, 395, 100, 53],
    ],
    items: [
      ["phone", 180, 420],
      ["vape", 370, 360],
      ["kebab", 740, 320],
      ["vape", 1140, 368],
      ["vape", 1500, 325],
      ["kebab", 1790, 420],
      ["kebab", 2440, 365],
    ],
    enemies: [
      [530, 450, 640],
      [950, 870, 1060],
      [1320, 1210, 1410],
      [2200, 2110, 2320],
    ],
    boss: [2010, 1880, 2150],
  },
];
export function createLevel(index, inventory = { hp: 100, vapes: 0 }) {
  const l = levels[index];
  return {
    ...l,
    platforms: l.platforms.map(([x, y, w, h]) => ({ x, y, w, h })),
    items: l.items.map(([type, x, y]) => ({
      type,
      x,
      y,
      w: 20,
      h: 24,
      taken: false,
    })),
    enemies: [
      ...l.enemies.map((e) => [...e, false]),
      ...(l.boss ? [[...l.boss, true]] : []),
    ].map(([x, min, max, boss]) => ({
      x,
      y: GROUND - (boss ? 60 : 32),
      w: boss ? 42 : 28,
      h: boss ? 60 : 32,
      min,
      max,
      dir: -1,
      hp: boss ? 12 : 2,
      boss,
      speed: boss ? 45 : 48 + index * 9,
      damage: boss ? 18 : 10 + index * 3,
    })),
    player: {
      x: 60,
      y: 380,
      w: 24,
      h: 38,
      vx: 0,
      vy: 0,
      hp: inventory.hp,
      vapes: inventory.vapes,
      guidance: false,
      facing: 1,
      grounded: false,
      invulnerable: 0,
      cooldown: 0,
      attack: 0,
    },
    exit: l.width - 105,
  };
}
export function step(world, input, dt, index) {
  const p = world.player;
  const prevY = p.y;
  p.invulnerable = Math.max(0, p.invulnerable - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  p.attack = Math.max(0, p.attack - dt);
  p.vx = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * 225;
  if (p.vx) p.facing = Math.sign(p.vx);
  if (input.jump && p.grounded) {
    p.vy = -580;
    p.grounded = false;
  }
  if (input.attack && damageFor(p.vapes) && p.cooldown === 0) {
    p.attack = 0.16;
    p.cooldown = 0.38;
    const hit = {
      x: p.facing > 0 ? p.x + p.w : p.x - 52,
      y: p.y - 4,
      w: 52,
      h: p.h + 8,
    };
    for (const e of world.enemies)
      if (e.hp > 0 && overlap(hit, e)) {
        e.hp -= damageFor(p.vapes);
      }
  }
  p.x = Math.max(0, Math.min(world.width - p.w, p.x + p.vx * dt));
  for (const b of world.platforms)
    if (overlap(p, b)) {
      if (p.vx > 0) p.x = b.x - p.w;
      else if (p.vx < 0) p.x = b.x + b.w;
    }
  p.vy += 1450 * dt;
  p.y += p.vy * dt;
  p.grounded = false;
  for (const b of [
    ...world.platforms,
    { x: 0, y: GROUND, w: world.width, h: 100 },
  ])
    if (overlap(p, b)) {
      if (p.vy >= 0 && prevY + p.h <= b.y + 2) {
        p.y = b.y - p.h;
        p.vy = 0;
        p.grounded = true;
      } else if (p.vy < 0 && prevY >= b.y + b.h - 2) {
        p.y = b.y + b.h;
        p.vy = 0;
      }
    }
  for (const item of world.items)
    if (!item.taken && overlap(p, item)) {
      collect(p, item.type);
      item.taken = true;
    }
  for (const e of world.enemies) {
    if (e.hp <= 0) continue;
    e.x += e.dir * e.speed * dt;
    if (e.x <= e.min || e.x >= e.max) {
      e.x = Math.max(e.min, Math.min(e.max, e.x));
      e.dir *= -1;
    }
    if (overlap(p, e)) {
      if (p.vy > 0 && prevY + p.h <= e.y + 12) {
        e.hp -= e.boss ? 3 : 2;
        p.y = e.y - p.h;
        p.vy = -360;
      } else if (!p.invulnerable) {
        p.hp = Math.max(0, p.hp - e.damage);
        p.invulnerable = 1.1;
      }
    }
  }
  if (p.hp <= 0) return "dead";
  if (p.x >= world.exit)
    return index === levels.length - 1 ? "victory" : "complete";
  return "playing";
}
