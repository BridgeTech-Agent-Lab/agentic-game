import { test } from "node:test";
import assert from "node:assert/strict";
import {
  collect,
  damageFor,
  createLevel,
  step,
  levels,
  GROUND,
} from "../src/model.js";
test("collectibles heal with cap, guide, unlock and scale pulse", () => {
  let p = { hp: 51, vapes: 0, guidance: false };
  collect(p, "kebab");
  assert.equal(p.hp, 81);
  collect(p, "kebab");
  assert.equal(p.hp, 100);
  collect(p, "phone");
  assert.equal(p.guidance, true);
  for (let i = 0; i < 5; i++) {
    assert.equal(damageFor(p.vapes), i < 3 ? 0 : i - 1);
    collect(p, "vape");
  }
});
test("all three authored streets have reachable platforms and exit; scale enemies modestly", () => {
  levels.forEach((l, i) => {
    let w = createLevel(i);
    assert.ok(w.exit < w.width);
    assert.ok(w.items.some((it) => it.type === "phone"));
    assert.ok(
      w.platforms.every((b) => GROUND - b.y < (580 * 580) / (2 * 1450) - 3),
    );
    assert.equal(w.enemies[0].damage, 10 + i * 3);
    assert.equal(w.enemies[0].speed, 48 + i * 9);
  });
  assert.ok(createLevel(2).enemies.some((e) => e.boss));
});
test("gravity lands on street and jump lands on raised obstacle", () => {
  let w = createLevel(0);
  w.enemies = [];
  for (let n = 0; n < 120; n++) step(w, {}, 1 / 120, 0);
  assert.equal(w.player.y, GROUND - w.player.h);
  w.player.x = 300;
  step(w, { jump: true, right: true }, 1 / 120, 0);
  for (let n = 0; n < 45; n++) step(w, { right: true }, 1 / 120, 0);
  for (let n = 0; n < 60; n++) step(w, {}, 1 / 120, 0);
  assert.equal(w.player.y, 400 - w.player.h);
  assert.ok(w.player.grounded);
});
test("stomp defeats a standard enemy; contact damages with invulnerability", () => {
  let w = createLevel(0),
    p = w.player,
    e = w.enemies[0];
  p.x = e.x;
  p.y = e.y - p.h - 1;
  p.vy = 180;
  step(w, {}, 1 / 120, 0);
  assert.equal(e.hp, 0);
  e = w.enemies[1];
  p.x = e.x;
  p.y = e.y;
  p.vy = 0;
  step(w, {}, 1 / 120, 0);
  assert.equal(p.hp, 90);
  step(w, {}, 1 / 120, 0);
  assert.equal(p.hp, 90);
});
test("pulse has short range, cooldown and extra vape damage", () => {
  let w = createLevel(0),
    p = w.player,
    e = w.enemies[0];
  p.vapes = 4;
  p.x = e.x - 45;
  p.y = e.y;
  step(w, { attack: true }, 1 / 120, 0);
  assert.equal(e.hp, -1);
  assert.equal(w.enemies[1].hp, 2);
  assert.ok(p.cooldown > 0);
});
test("death takes priority, exit advances and final exit wins; retry snapshots do not mutate", () => {
  let inv = { hp: 70, vapes: 4 };
  let w = createLevel(0, inv);
  w.player.hp = 0;
  assert.equal(step(w, {}, 1 / 120, 0), "dead");
  assert.deepEqual(inv, { hp: 70, vapes: 4 });
  for (let i = 0; i < 3; i++) {
    w = createLevel(i);
    w.player.x = w.exit;
    assert.equal(step(w, {}, 1 / 120, i), i === 2 ? "victory" : "complete");
  }
});
