import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const rootDir = path.resolve(import.meta.dirname, "..");

function loadScript(relPath, context) {
  const code = fs.readFileSync(path.join(rootDir, relPath), "utf8");
  vm.runInContext(code, context, { filename: relPath });
}

const context = vm.createContext({
  globalThis: null,
  Math,
  console
});
context.globalThis = context;

loadScript("src/constants.js", context);
loadScript("src/audio.js", context);
loadScript("src/levels.js", context);
loadScript("src/entities.js", context);

const EB = context.EclipseBolometer;
const sound = new EB.SoundManager();

// 1. Validate 6 levels
assert.equal(EB.LEVELS.length, 6, "Expected 6 observatory dome levels");

EB.LEVELS.forEach((lvl, idx) => {
  assert.equal(lvl.id, idx + 1, `Level ${idx} id mismatch`);
  assert.ok(lvl.name && lvl.subtitle && lvl.hint, `Level ${lvl.id} missing text`);
  assert.ok(lvl.platforms.length >= 4, `Level ${lvl.id} needs at least 4 platforms`);
  assert.ok(lvl.heats.length >= 2, `Level ${lvl.id} needs at least 2 heat sources`);
});

// 2. Test crumbling tile 2-second timer
const state1 = EB.Entities.createLevelState(EB.LEVELS[0]);
const crumblePlat = state1.platforms.find((p) => p.crumble);
assert.ok(crumblePlat, "Level 1 should have a crumbling platform");
state1.player.x = crumblePlat.x + 20;
state1.player.y = crumblePlat.y - state1.player.h - 1;
state1.player.vy = 20;
EB.Entities.updatePlayer(state1, { left: false, right: false, jump: false }, 0.05, sound);
assert.equal(crumblePlat.state, "crumbling", "Stepping on cracked tile should start crumble timer");

for (let i = 0; i < 25; i++) {
  EB.Entities.updatePlatforms(state1, 0.1, sound);
}
assert.equal(crumblePlat.state, "fallen", "Cracked tile should fall after 2 seconds");

// 3. Test bolometer beam heat mapping
let score = 0;
const h0 = state1.heats[0];
state1.player.x = h0.x - 90;
state1.player.y = h0.y - state1.player.h / 2;
state1.player.aimAngle = 0;
for (let i = 0; i < 20; i++) {
  EB.Entities.updateBeamAndPenumbras(state1, 0.1, sound, (pts) => (score += pts));
}
assert.equal(h0.mapped, true, "Aiming beam at heat source should map it");
assert.equal(score, 200, "Mapping a heat source should award 200 points");

console.log("ALL 6 DOMES & BOLOMETER VERIFICATION PASSED (score=" + score + ")");
