import {
  WIDTH,
  HEIGHT,
  GROUND,
  levels,
  createLevel,
  step,
  damageFor,
} from "./model.js";
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d");
ctx.imageSmoothingEnabled = false;
let state = "title",
  index = 0,
  entry = { hp: 100, vapes: 0 },
  world = createLevel(0),
  camera = 0,
  time = 0,
  last = 0,
  accumulator = 0;
const keys = new Set();
function clearInput() {
  keys.clear();
  jump = attack = false;
}
let jump = false,
  attack = false;
const palettes = [
  ["#172c40", "#284653", "#eebc78", "#85c6bd"],
  ["#192b45", "#314c69", "#c3c8e3", "#91ccdd"],
  ["#282a42", "#41415d", "#efaf88", "#c9acda"],
];
const rect = (x, y, w, h, c) => {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
};
function text(t, x, y, size = 14, c = "#e9e8df", align = "left") {
  ctx.fillStyle = c;
  ctx.font = `bold ${size}px monospace`;
  ctx.textAlign = align;
  ctx.fillText(t, Math.round(x), Math.round(y));
  ctx.textAlign = "left";
}
function begin() {
  index = 0;
  entry = { hp: 100, vapes: 0 };
  load();
}
function load() {
  world = createLevel(index, entry);
  camera = 0;
  state = "playing";
  clearInput();
  canvas.focus();
}
function action(code) {
  if (code === "Enter") {
    if (state === "title" || state === "victory") begin();
    else if (state === "dead") load();
    else if (state === "complete") {
      entry = { hp: world.player.hp, vapes: world.player.vapes };
      index++;
      load();
    } else if (state === "paused") {
      clearInput();
      state = "playing";
    }
  }
  if (
    (code === "KeyP" || code === "Escape") &&
    ["playing", "paused"].includes(state)
  ) {
    state = state === "playing" ? "paused" : "playing";
    clearInput();
  }
  if (code === "KeyR" && state !== "title" && state !== "victory") load();
}
window.addEventListener("keydown", (e) => {
  if (document.activeElement !== canvas) return;
  if (
    [
      "Space",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Escape",
    ].includes(e.code)
  )
    e.preventDefault();
  if (!e.repeat) {
    action(e.code);
    if (state === "playing") {
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) jump = true;
      if (["KeyX", "KeyJ"].includes(e.code)) attack = true;
    }
  }
  if (state === "playing") keys.add(e.code);
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => {
  clearInput();
  if (state === "playing") state = "paused";
});
canvas.addEventListener("blur", () => {
  clearInput();
  if (state === "playing") state = "paused";
});
canvas.addEventListener("pointerdown", () => canvas.focus());
function city() {
  const [sky, wall, gold, mint] = palettes[index];
  rect(0, 0, 960, 540, sky);
  rect(764 - camera * 0.08, 52, 34, 34, "#e4d6aa");
  rect(758 - camera * 0.08, 47, 30, 30, sky);
  for (let i = 0; i < 21; i++) {
    let x = i * 75 - ((camera * 0.22) % 75);
    let h = 90 + ((i * 39) % 100);
    rect(x, 285 - h, 65, h, "#1c3448");
    for (let yy = 300 - h; yy < 270; yy += 22)
      for (let xx = x + 10; xx < x + 59; xx += 19)
        rect(xx, yy, 5, 8, i % 3 ? "#536271" : "#b39e72");
  }
  for (let i = 0; i < Math.ceil(world.width / 410); i++) {
    const x = i * 410 - camera;
    rect(x, 174, 403, 253, wall);
    rect(x + 8, 178, 387, 6, "#506371");
    for (let row = 0; row < 3; row++)
      for (let col = 0; col < 5; col++) {
        const wx = x + 21 + col * 76,
          wy = 198 + row * 28;
        rect(wx, wy, 40, 18, "#142a3a");
        rect(wx + 4, wy + 3, 12, 12, (col + row + i) % 3 ? "#617276" : gold);
      }
    rect(x + 12, 292, 379, 32, "#101f2d");
    text(world.shops[i % world.shops.length], x + 201, 314, 17, gold, "center");
    rect(x + 17, 327, 366, 15, mint);
    for (let j = 0; j < 12; j++) rect(x + 17 + j * 31, 327, 15, 15, "#e6ce9d");
    rect(x + 26, 349, 225, 76, "#102331");
    rect(x + 33, 356, 211, 54, "#b58d66");
    for (let j = 0; j < 6; j++) {
      rect(x + 40 + j * 34, 363, 23, 34, j % 2 ? "#ddb97a" : "#668f91");
      rect(x + 39 + j * 34, 399, 26, 4, "#213644");
    }
    rect(x + 267, 348, 80, 79, "#102331");
    rect(x + 276, 356, 61, 54, "#55767c");
    rect(x + 320, 387, 4, 4, gold);
    rect(x, 424, 403, 8, "#0e1d2b");
  }
  rect(0, 432, 960, 16, "#85918b");
  rect(0, 448, 960, 92, "#263644");
  rect(0, 452, 960, 3, "#111e2b");
  for (let i = 0; i < 24; i++) {
    const x = i * 60 - (camera % 60);
    rect(x, 438, 47, 2, "#455c66");
    rect(x, 489, 23, 3, "#52616a");
  }
  for (let x = 180; x < world.width; x += 650) {
    let sx = x - camera;
    rect(sx, 245, 6, 187, "#122432");
    rect(sx - 19, 243, 44, 5, "#172632");
    rect(sx - 16, 248, 38, 7, gold);
    rect(sx - 8, 255, 22, 3, "#f2d5a0");
  }
  for (const b of world.platforms) {
    let x = b.x - camera;
    rect(x, b.y, b.w, b.h, "#384c55");
    rect(x, b.y, b.w, 5, "#a9b2a0");
    rect(x + 5, b.y + 9, b.w - 10, Math.max(4, b.h - 14), "#4e6767");
    for (let j = 13; j < b.w - 10; j += 24)
      rect(x + j, b.y + 10, 3, Math.max(2, b.h - 16), "#293e48");
  }
  let ex = world.exit - camera;
  rect(ex, 320, 7, 128, mint);
  rect(ex - 35, 315, 91, 31, "#102432");
  text("EXIT →", ex + 10, 336, 13, mint, "center");
  rect(ex + 15, 373, 50, 75, "#101f2d");
  rect(ex + 20, 380, 40, 59, "#68948b");
}
function item(it) {
  const x = it.x - camera,
    y = it.y + Math.sin(time * 3 + it.x) * 2;
  if (it.type === "vape") {
    rect(x + 6, y, 8, 21, "#d4add8");
    rect(x + 8, y - 3, 4, 5, "#e8dfd8");
    rect(x + 8, y + 7, 4, 5, "#78588c");
  }
  if (it.type === "phone") {
    rect(x + 3, y, 15, 24, "#d8e1dc");
    rect(x + 5, y + 3, 11, 15, "#4bacae");
    rect(x + 9, y + 20, 3, 2, "#1a3547");
  }
  if (it.type === "kebab") {
    rect(x + 9, y - 2, 3, 29, "#e0b97a");
    for (let j = 0; j < 3; j++) {
      rect(x + 3, y + j * 7, 16, 5, "#d78b5a");
      rect(x + 5, y + j * 7 + 4, 12, 2, "#a9bd75");
    }
  }
}
function person(p, enemy = false) {
  let x = p.x - camera,
    y = p.y;
  const big = p.boss,
    s = big ? 1.5 : 1;
  if (!enemy && p.invulnerable > 0 && Math.floor(time * 16) % 2) return;
  rect(x + 3, y + p.h, p.w - 6, 3, "#14232c");
  rect(x + 5, y, 14 * s, 12 * s, enemy ? "#b8c7bf" : "#f2c69d");
  rect(x + 3, y - 3, 18 * s, 7, enemy ? "#945b77" : "#91d5c5");
  rect(
    x + 2,
    y + 13 * s,
    20 * s,
    15 * s,
    enemy ? (big ? "#a578ae" : "#c47775") : "#e8b66e",
  );
  rect(x, y + 15 * s, 5, 13 * s, enemy ? "#9c6869" : "#f2c69d");
  rect(x + 15 * s, y + 4 * s, 3, 3, "#213443");
  let stride = Math.abs(p.vx || p.speed) ? Math.sin(time * 13) * 3 : 0;
  rect(x + 4, y + 28 * s, 7 * s, 10 * s + stride, "#172d3f");
  rect(x + 14 * s, y + 28 * s, 7 * s, 10 * s - stride, "#172d3f");
  if (big) {
    text("WARDEN", x + 20, y - 16, 10, "#eec3dc", "center");
    rect(x - 3, y - 10, 48, 3, "#312943");
    rect(x - 3, y - 10, (48 * Math.max(0, p.hp)) / 12, 3, "#d8a9cf");
  }
}
function hud() {
  rect(18, 17, 280, 65, "#101d2bea");
  text("HP", 31, 39, 11, "#a3bac3");
  rect(58, 29, 147, 11, "#34414f");
  rect(59, 30, (145 * world.player.hp) / 100, 9, "#8ed2b3");
  text(String(world.player.hp), 218, 40, 13);
  text(
    `VAPES ${world.player.vapes}  /  ${damageFor(world.player.vapes) ? "PULSE " + damageFor(world.player.vapes) + " DMG" : "PULSE LOCKED"}`,
    31,
    66,
    11,
    "#efc682",
  );
  text(levels[index].name, 935, 35, 14, "#e6d6b5", "right");
  if (world.player.guidance)
    text(
      `EXIT → ${Math.max(0, Math.ceil((world.exit - world.player.x) / 10))}m`,
      935,
      59,
      13,
      "#99d8c8",
      "right",
    );
  rect(31, 91, 190, 3, "#4b5c69");
  rect(31, 91, 190 * Math.min(1, world.player.x / world.exit), 3, "#ecc17f");
}
function overlay() {
  rect(0, 0, 960, 540, state === "title" ? "#0d1b2cba" : "#0d1b2cdb");
  let title, sub, button;
  if (state === "title") {
    text(
      "A SMALL JOURNEY THROUGH THE SLEEPLESS CITY",
      480,
      138,
      11,
      "#a2d9cd",
      "center",
    );
    title = "LANTERN MILE";
    sub = "The last train is waiting. Make it through three streets.";
    button = "ENTER  /  BEGIN THE WALK";
  }
  if (state === "paused") {
    title = "TAKE A BREATHER";
    sub = "Your street is waiting right where you left it.";
    button = "ENTER / P / ESC  TO RESUME";
  }
  if (state === "dead") {
    title = "END OF THE ROAD";
    sub = "A fresh start, same street. Your entry inventory is restored.";
    button = "ENTER / R  TO RETRY";
  }
  if (state === "complete") {
    title = "STREET COMPLETE";
    sub = `${world.name.slice(5)} is behind you. Keep your finds for the next block.`;
    button = "ENTER  /  NEXT STREET";
  }
  if (state === "victory") {
    title = "HOME BEFORE DAWN";
    sub = "Three streets crossed. The last train is yours.";
    button = "ENTER  /  PLAY AGAIN";
  }
  text(title, 480, 218, state === "title" ? 55 : 38, "#f4d09b", "center");
  text(sub, 480, 258, 13, "#c1ced5", "center");
  rect(315, 291, 330, 43, "#eac28a");
  text(button, 480, 318, 14, "#182c3e", "center");
  if (state === "title") {
    text(
      "← → / A D  MOVE     SPACE  JUMP     X  PULSE",
      480,
      373,
      12,
      "#e0e5db",
      "center",
    );
    text(
      "KEBAB +30 HP   ·   PHONE = EXIT GUIDE   ·   3 VAPES = PULSE",
      480,
      405,
      11,
      "#a5c5c6",
      "center",
    );
    text(
      "Stomp enemies, strike when equipped, or slip past them.",
      480,
      434,
      11,
      "#a6b6c5",
      "center",
    );
  } else
    text(
      `HP ${world.player.hp}  ·  VAPES ${world.player.vapes}`,
      480,
      374,
      13,
      "#a5c5c6",
      "center",
    );
}
function frame(now) {
  let dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  time += dt;
  if (state === "playing") {
    accumulator += dt;
    while (accumulator >= 1 / 120) {
      state = step(
        world,
        {
          left: keys.has("ArrowLeft") || keys.has("KeyA"),
          right: keys.has("ArrowRight") || keys.has("KeyD"),
          jump,
          attack,
        },
        1 / 120,
        index,
      );
      jump = attack = false;
      accumulator -= 1 / 120;
      if (state !== "playing") break;
    }
  } else accumulator = 0;
  camera = Math.max(0, Math.min(world.width - WIDTH, world.player.x - 310));
  city();
  for (const it of world.items) if (!it.taken) item(it);
  for (const e of world.enemies) if (e.hp > 0) person(e, true);
  person(world.player);
  if (world.player.attack > 0) {
    const p = world.player;
    rect(
      p.x - camera + (p.facing > 0 ? p.w : -52),
      p.y + 4,
      52,
      24,
      "#abe6db99",
    );
  }
  hud();
  if (state !== "playing") overlay();
  const label = state === "playing" ? world.name : state.toUpperCase();
  if (document.querySelector("#status").textContent !== label)
    document.querySelector("#status").textContent = label;
  requestAnimationFrame(frame);
}
canvas.focus();
requestAnimationFrame(frame);
