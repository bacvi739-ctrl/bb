/* ==========================================================================
   裝甲誌 · 2D 主力戰車實戰射擊演習場（Pure HTML5 Canvas + Vanilla JS）
   依資料庫實車數據決定裝甲、機動、裝填與主動防禦性能
   ========================================================================== */

import { TANKS } from './tanks-data.js';
import { soundEngine } from './sound-engine.js';

const ARENA_W = 960;
const ARENA_H = 560;

const MISSIONS = [
  {
    id: 'skirmish',
    name: '標準裝甲遭遇戰',
    desc: '敵軍 3 輛主力戰車分散駐防於掩體周邊，適合熟悉車體擺角與火砲前置量。',
    enemyIds: ['t-55', 'm60a3-patton', 't90m']
  },
  {
    id: 'assault',
    name: '高強度裝甲突擊',
    desc: '迎戰 5 輛現代化三代半主力戰車（含分批增援），考驗地形利用與煙幕掩護。',
    enemyIds: ['leclerc', 'ztz-99a', 't90m', 'k2-black-panther', 'leopard-2a7v']
  },
  {
    id: 'apex',
    name: '巔峰對決演習',
    desc: '對陣具備複合裝甲與主動防禦的 4 輛頂尖戰車，體驗高膛壓穿甲與跳彈對決。',
    enemyIds: ['merkava-mk4m', 'm1a2-sepv3', 'leopard-2a7v', 't14-armata']
  }
];

const battleState = {
  phase: 'MENU', // 'MENU' | 'PLAYING' | 'PAUSED' | 'VICTORY' | 'DEFEAT'
  playerTankId: 'm1a2-sepv3',
  missionId: 'skirmish',
  rafId: null,
  lastTs: 0,
  mountedContainer: null,
  world: null
};

const keys = new Set();
const mouse = { x: ARENA_W * 0.65, y: ARENA_H * 0.5, downLeft: false, downRight: false };
const touchInput = { up: false, down: false, left: false, right: false, mg: false };

function getTankById(id) {
  return TANKS.find((t) => t.id === id) || TANKS[0];
}

function getTankPalette(tank) {
  if (tank.country === '美國' || tank.country === '英國' || tank.country === '以色列') {
    return { hull: '#b7a078', turret: '#c4ae86', stroke: '#4a3f2d' };
  }
  if (tank.country === '俄羅斯' || tank.country === '蘇聯 / 俄羅斯' || tank.country === '中國') {
    return { hull: '#46543d', turret: '#526247', stroke: '#1f261b' };
  }
  return { hull: '#586446', turret: '#667352', stroke: '#252b1e' };
}

function computeTankCombatStats(tank) {
  const hasHardAps =
    tank.id === 'm1a2-sepv3' || tank.id === 'merkava-mk4m' || tank.id === 't14-armata';
  const maxHp = Math.round(95 + tank.ratings.protection * 1.05);
  const speedPx = 88 + tank.maxSpeedKmh * 1.15;
  const turnSpeed = 1.65 + (tank.powerToWeight / 30) * 0.9;
  const reloadSec = tank.autoloader ? 2.45 : 3.15;
  const cannonDmg = Math.round(32 + (tank.caliberMm - 100) * 0.65 + (tank.ratings.firepower - 70) * 0.35);
  const shellSpeed = tank.mainGun.includes('L/55') || tank.caliberMm >= 125 ? 690 : 610;
  return {
    maxHp,
    speedPx,
    turnSpeed,
    reloadSec,
    cannonDmg,
    shellSpeed,
    hasHardAps,
    apsCooldownSec: 13
  };
}

function createObstacles() {
  return [
    { x: 250, y: 120, w: 72, h: 120, label: '碉堡' },
    { x: 250, y: 330, w: 72, h: 115, label: '掩體' },
    { x: 455, y: 235, w: 60, h: 90, label: '岩塊' },
    { x: 645, y: 110, w: 75, h: 115, label: '碉堡' },
    { x: 645, y: 335, w: 75, h: 120, label: '掩體' }
  ];
}

function createTankActor(tank, x, y, hullAngle, isPlayer) {
  const stats = computeTankCombatStats(tank);
  return {
    tank,
    stats,
    isPlayer,
    x,
    y,
    radius: 21,
    hullAngle,
    turretAngle: hullAngle,
    speed: 0,
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    reloadLeft: 0,
    mgCooldown: 0,
    recoil: 0,
    apsTimer: 0,
    smokeCharges: isPlayer ? 2 : 0,
    smokeActiveTimer: 0,
    alive: true,
    aiFireWait: 1.2 + Math.random() * 1.4,
    aiStrafeDir: Math.random() > 0.5 ? 1 : -1,
    aiStrafeTimer: 2 + Math.random() * 2,
    treadOffset: 0
  };
}

function initWorld() {
  const playerTank = getTankById(battleState.playerTankId);
  const mission = MISSIONS.find((m) => m.id === battleState.missionId) || MISSIONS[0];

  const spawnPoints = [
    { x: ARENA_W - 110, y: 110 },
    { x: ARENA_W - 125, y: ARENA_H - 110 },
    { x: ARENA_W - 180, y: ARENA_H * 0.5 },
    { x: ARENA_W * 0.55, y: 80 },
    { x: ARENA_W * 0.55, y: ARENA_H - 80 }
  ];

  const player = createTankActor(playerTank, 105, ARENA_H * 0.5, 0, true);
  const enemies = mission.enemyIds.map((eid, idx) => {
    const sp = spawnPoints[idx % spawnPoints.length];
    const enemyTank = getTankById(eid);
    // Slightly scale enemy HP so multi-enemy battles feel brisk and fun
    const actor = createTankActor(enemyTank, sp.x, sp.y, Math.PI, false);
    actor.maxHp = Math.round(actor.maxHp * 0.85);
    actor.hp = actor.maxHp;
    return actor;
  });

  battleState.world = {
    player,
    enemies,
    obstacles: createObstacles(),
    projectiles: [],
    particles: [],
    trackMarks: [],
    smokeClouds: [],
    floatingTexts: [],
    stats: {
      shotsFired: 0,
      hitsLanded: 0,
      ricochets: 0,
      apsIntercepts: 0,
      kills: 0,
      elapsedSec: 0
    },
    shake: 0,
    trackTimer: 0
  };
}

export function setSelectedBattleTank(tankId) {
  if (TANKS.some((t) => t.id === tankId)) {
    battleState.playerTankId = tankId;
  }
}

export function cleanupBattleView() {
  if (battleState.rafId) {
    cancelAnimationFrame(battleState.rafId);
    battleState.rafId = null;
  }
  soundEngine.stopEngine();
  keys.clear();
  mouse.downLeft = false;
  mouse.downRight = false;
  touchInput.up = false;
  touchInput.down = false;
  touchInput.left = false;
  touchInput.right = false;
  touchInput.mg = false;
  if (battleState.phase === 'PLAYING') {
    battleState.phase = 'PAUSED';
  }
}

/* ==========================================================================
   Physics & Combat Simulation
   ========================================================================== */

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function circleRectCollide(cx, cy, r, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function moveTankWithCollisions(actor, dx, dy, obstacles, allActors) {
  const nextX = clamp(actor.x + dx, actor.radius + 10, ARENA_W - actor.radius - 10);
  let blockedX = false;
  for (const ob of obstacles) {
    if (circleRectCollide(nextX, actor.y, actor.radius, ob)) {
      blockedX = true;
      break;
    }
  }
  if (!blockedX) {
    for (const other of allActors) {
      if (other !== actor && other.alive && Math.hypot(nextX - other.x, actor.y - other.y) < actor.radius + other.radius) {
        blockedX = true;
        break;
      }
    }
  }
  if (!blockedX) actor.x = nextX;

  const nextY = clamp(actor.y + dy, actor.radius + 10, ARENA_H - actor.radius - 10);
  let blockedY = false;
  for (const ob of obstacles) {
    if (circleRectCollide(actor.x, nextY, actor.radius, ob)) {
      blockedY = true;
      break;
    }
  }
  if (!blockedY) {
    for (const other of allActors) {
      if (other !== actor && other.alive && Math.hypot(actor.x - other.x, nextY - other.y) < actor.radius + other.radius) {
        blockedY = true;
        break;
      }
    }
  }
  if (!blockedY) actor.y = nextY;
}

function hasLineOfSight(x1, y1, x2, y2, obstacles) {
  const steps = 14;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y1 + (y2 - y1) * t;
    for (const ob of obstacles) {
      if (px >= ob.x && px <= ob.x + ob.w && py >= ob.y && py <= ob.y + ob.h) {
        return false;
      }
    }
  }
  return true;
}

function spawnParticles(x, y, count, color, speedMax, lifeSec) {
  const w = battleState.world;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = 25 + Math.random() * speedMax;
    w.particles.push({
      x,
      y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      life: lifeSec * (0.6 + Math.random() * 0.5),
      maxLife: lifeSec,
      size: 2 + Math.random() * 3.5,
      color
    });
  }
}

function addFloatingText(x, y, text, color) {
  battleState.world.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 1.05
  });
}

function fireMainCannon(actor) {
  if (!actor.alive || actor.reloadLeft > 0) return;
  const w = battleState.world;
  actor.reloadLeft = actor.stats.reloadSec;
  actor.recoil = 7;

  const muzzleX = actor.x + Math.cos(actor.turretAngle) * 32;
  const muzzleY = actor.y + Math.sin(actor.turretAngle) * 32;

  w.projectiles.push({
    type: 'apfsds',
    ownerIsPlayer: actor.isPlayer,
    x: muzzleX,
    y: muzzleY,
    vx: Math.cos(actor.turretAngle) * actor.stats.shellSpeed,
    vy: Math.sin(actor.turretAngle) * actor.stats.shellSpeed,
    damage: actor.stats.cannonDmg,
    angle: actor.turretAngle,
    life: 2.2
  });

  if (actor.isPlayer) {
    w.stats.shotsFired += 1;
    w.shake = Math.max(w.shake, 5.5);
  }
  spawnParticles(muzzleX, muzzleY, 10, '#f59e0b', 140, 0.25);
  soundEngine.playCannonFire(actor.tank.caliberMm);
}

function fireCoaxialMg(actor) {
  if (!actor.alive || actor.mgCooldown > 0) return;
  const w = battleState.world;
  actor.mgCooldown = 0.11;

  const spread = (Math.random() - 0.5) * 0.09;
  const ang = actor.turretAngle + spread;
  const muzzleX = actor.x + Math.cos(actor.turretAngle) * 26;
  const muzzleY = actor.y + Math.sin(actor.turretAngle) * 26;

  w.projectiles.push({
    type: 'mg',
    ownerIsPlayer: actor.isPlayer,
    x: muzzleX,
    y: muzzleY,
    vx: Math.cos(ang) * 760,
    vy: Math.sin(ang) * 760,
    damage: 3.5,
    angle: ang,
    life: 0.9
  });

  if (actor.isPlayer) {
    soundEngine.playMachineGun();
  }
}

function deploySmoke() {
  const w = battleState.world;
  if (!w || !w.player.alive || w.player.smokeCharges <= 0) return;
  w.player.smokeCharges -= 1;
  w.player.smokeActiveTimer = 5.0;
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    w.smokeClouds.push({
      x: w.player.x + Math.cos(ang) * 28,
      y: w.player.y + Math.sin(ang) * 28,
      r: 36 + Math.random() * 14,
      life: 5.5
    });
  }
  soundEngine.playSmokeDeploy();
  updateHudDom();
}

function applyProjectileHit(proj, target) {
  const w = battleState.world;

  // Hard-kill APS intercept check for main shells
  if (proj.type === 'apfsds' && target.stats.hasHardAps && target.apsTimer <= 0) {
    target.apsTimer = target.stats.apsCooldownSec;
    if (proj.ownerIsPlayer || target.isPlayer) {
      w.stats.apsIntercepts += 1;
    }
    spawnParticles(proj.x, proj.y, 14, '#38bdf8', 150, 0.32);
    addFloatingText(target.x, target.y - 26, 'APS 主動攔截!', '#38bdf8');
    soundEngine.playApsIntercept();
    return;
  }

  // Armor angle / ricochet calculation for APFSDS
  if (proj.type === 'apfsds') {
    const incomingAngle = Math.atan2(proj.y - target.y, proj.x - target.x);
    const relFront = Math.abs(normalizeAngle(incomingAngle - target.hullAngle));
    const isFrontHit = relFront < 0.72;
    const isRearHit = relFront > 2.35;

    const armorFactor = target.tank.ratings.protection / 100;
    const ricochetChance = isFrontHit ? clamp((armorFactor - 0.55) * 0.48, 0.04, 0.28) : 0.03;

    if (Math.random() < ricochetChance) {
      if (proj.ownerIsPlayer) w.stats.ricochets += 1;
      spawnParticles(proj.x, proj.y, 10, '#fde047', 170, 0.28);
      addFloatingText(target.x, target.y - 24, '裝甲跳彈!', '#fde047');
      soundEngine.playArmorHit(false);
      return;
    }

    const dmgMultiplier = isFrontHit ? 0.85 : isRearHit ? 1.35 : 1.05;
    const dmg = Math.round(proj.damage * dmgMultiplier);
    target.hp = Math.max(0, target.hp - dmg);
    if (proj.ownerIsPlayer) w.stats.hitsLanded += 1;

    spawnParticles(proj.x, proj.y, 12, '#f97316', 140, 0.3);
    addFloatingText(target.x, target.y - 24, `-${dmg}`, target.isPlayer ? '#ef4444' : '#faf8f4');
    soundEngine.playArmorHit(true);
  } else {
    // Coaxial MG light chip damage
    target.hp = Math.max(0, target.hp - proj.damage);
    spawnParticles(proj.x, proj.y, 4, '#fbbf24', 80, 0.16);
  }

  if (target.hp <= 0 && target.alive) {
    target.alive = false;
    spawnParticles(target.x, target.y, 32, '#ef4444', 200, 0.75);
    spawnParticles(target.x, target.y, 18, '#57534e', 110, 1.1);
    w.shake = Math.max(w.shake, 9);
    soundEngine.playExplosion();

    if (!target.isPlayer) {
      w.stats.kills += 1;
      addFloatingText(target.x, target.y - 30, '目標擊毀!', '#a3e635');
      // Slight field repair boost on kill
      w.player.hp = Math.min(w.player.maxHp, w.player.hp + 15);
    }
  }
}

function stepWorld(dt) {
  const w = battleState.world;
  if (!w) return;
  const p = w.player;
  const allActors = [p, ...w.enemies];

  w.stats.elapsedSec += dt;
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 18);

  // 1. Player Movement & Turret Aiming
  let throttleInput = 0;
  let turnInput = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp') || touchInput.up) throttleInput += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown') || touchInput.down) throttleInput -= 0.75;
  if (keys.has('KeyA') || keys.has('ArrowLeft') || touchInput.left) turnInput -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight') || touchInput.right) turnInput += 1;

  if (p.alive) {
    p.hullAngle = normalizeAngle(p.hullAngle + turnInput * p.stats.turnSpeed * dt);
    const targetSpeed = throttleInput * p.stats.speedPx;
    p.speed += (targetSpeed - p.speed) * Math.min(1, dt * 6);
    const dx = Math.cos(p.hullAngle) * p.speed * dt;
    const dy = Math.sin(p.hullAngle) * p.speed * dt;
    moveTankWithCollisions(p, dx, dy, w.obstacles, allActors);
    p.treadOffset += Math.abs(p.speed) * dt * 0.4;

    // Smooth turret traverse toward mouse cursor
    const desiredTurret = Math.atan2(mouse.y - p.y, mouse.x - p.x);
    const diff = normalizeAngle(desiredTurret - p.turretAngle);
    const turretRate = 3.2 * dt;
    p.turretAngle = normalizeAngle(
      p.turretAngle + clamp(diff, -turretRate, turretRate)
    );

    if (p.reloadLeft > 0) p.reloadLeft = Math.max(0, p.reloadLeft - dt);
    if (p.mgCooldown > 0) p.mgCooldown = Math.max(0, p.mgCooldown - dt);
    if (p.apsTimer > 0) p.apsTimer = Math.max(0, p.apsTimer - dt);
    if (p.smokeActiveTimer > 0) p.smokeActiveTimer = Math.max(0, p.smokeActiveTimer - dt);
    if (p.recoil > 0) p.recoil = Math.max(0, p.recoil - dt * 22);

    if (mouse.downLeft) fireMainCannon(p);
    if (mouse.downRight || keys.has('ShiftLeft') || keys.has('ShiftRight') || touchInput.mg) {
      fireCoaxialMg(p);
    }

    const speedRatio = Math.abs(p.speed) / p.stats.speedPx;
    soundEngine.updateEngine(speedRatio, turnInput !== 0);
  }

  // 2. Enemy AI Update
  for (const enemy of w.enemies) {
    if (!enemy.alive) continue;
    if (enemy.reloadLeft > 0) enemy.reloadLeft = Math.max(0, enemy.reloadLeft - dt);
    if (enemy.apsTimer > 0) enemy.apsTimer = Math.max(0, enemy.apsTimer - dt);
    if (enemy.recoil > 0) enemy.recoil = Math.max(0, enemy.recoil - dt * 22);

    const distToPlayer = Math.hypot(p.x - enemy.x, p.y - enemy.y);
    const playerHiddenInSmoke = p.smokeActiveTimer > 0 && distToPlayer > 160;
    const angleToPlayer = Math.atan2(p.y - enemy.y, p.x - enemy.x);

    // Turret tracks player unless obscured by smoke
    if (!playerHiddenInSmoke) {
      const tDiff = normalizeAngle(angleToPlayer - enemy.turretAngle);
      const tStep = 1.65 * dt;
      enemy.turretAngle = normalizeAngle(enemy.turretAngle + clamp(tDiff, -tStep, tStep));
    }

    // Tactical maneuvering: keep preferred engagement distance 220-420px
    enemy.aiStrafeTimer -= dt;
    if (enemy.aiStrafeTimer <= 0) {
      enemy.aiStrafeDir *= -1;
      enemy.aiStrafeTimer = 2.0 + Math.random() * 2.5;
    }

    const desiredHullAngle =
      distToPlayer > 380
        ? angleToPlayer
        : distToPlayer < 190
          ? normalizeAngle(angleToPlayer + Math.PI)
          : normalizeAngle(angleToPlayer + (Math.PI / 2) * enemy.aiStrafeDir);

    const hDiff = normalizeAngle(desiredHullAngle - enemy.hullAngle);
    enemy.hullAngle = normalizeAngle(
      enemy.hullAngle + clamp(hDiff, -enemy.stats.turnSpeed * 0.7 * dt, enemy.stats.turnSpeed * 0.7 * dt)
    );
    enemy.speed = enemy.stats.speedPx * 0.56;
    moveTankWithCollisions(
      enemy,
      Math.cos(enemy.hullAngle) * enemy.speed * dt,
      Math.sin(enemy.hullAngle) * enemy.speed * dt,
      w.obstacles,
      allActors
    );
    enemy.treadOffset += Math.abs(enemy.speed) * dt * 0.4;

    // Fire if lined up and has LOS
    enemy.aiFireWait -= dt;
    if (
      !playerHiddenInSmoke &&
      enemy.aiFireWait <= 0 &&
      enemy.reloadLeft <= 0 &&
      Math.abs(normalizeAngle(angleToPlayer - enemy.turretAngle)) < 0.16 &&
      hasLineOfSight(enemy.x, enemy.y, p.x, p.y, w.obstacles)
    ) {
      fireMainCannon(enemy);
      enemy.aiFireWait = 1.6 + Math.random() * 1.5;
    }
  }

  // 3. Track Marks
  w.trackTimer -= dt;
  if (w.trackTimer <= 0) {
    w.trackTimer = 0.08;
    for (const actor of allActors) {
      if (actor.alive && Math.abs(actor.speed) > 16) {
        w.trackMarks.push({
          x: actor.x,
          y: actor.y,
          angle: actor.hullAngle,
          life: 6.5
        });
      }
    }
    if (w.trackMarks.length > 260) w.trackMarks.splice(0, w.trackMarks.length - 260);
  }

  // 4. Projectiles
  for (let i = w.projectiles.length - 1; i >= 0; i--) {
    const pr = w.projectiles[i];
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;

    let hitSomething = false;
    if (pr.x < 0 || pr.x > ARENA_W || pr.y < 0 || pr.y > ARENA_H || pr.life <= 0) {
      hitSomething = true;
    }

    if (!hitSomething) {
      for (const ob of w.obstacles) {
        if (pr.x >= ob.x && pr.x <= ob.x + ob.w && pr.y >= ob.y && pr.y <= ob.y + ob.h) {
          spawnParticles(pr.x, pr.y, pr.type === 'apfsds' ? 8 : 3, '#d6d3d1', 90, 0.25);
          hitSomething = true;
          break;
        }
      }
    }

    if (!hitSomething) {
      const targets = pr.ownerIsPlayer ? w.enemies : [p];
      for (const tgt of targets) {
        if (!tgt.alive) continue;
        if (Math.hypot(pr.x - tgt.x, pr.y - tgt.y) <= tgt.radius + 3) {
          applyProjectileHit(pr, tgt);
          hitSomething = true;
          break;
        }
      }
    }

    if (hitSomething) {
      w.projectiles.splice(i, 1);
    }
  }

  // 5. Particles, Smoke & Floating Text
  for (let i = w.particles.length - 1; i >= 0; i--) {
    const pt = w.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= 0.94;
    pt.vy *= 0.94;
    pt.life -= dt;
    if (pt.life <= 0) w.particles.splice(i, 1);
  }
  for (let i = w.trackMarks.length - 1; i >= 0; i--) {
    w.trackMarks[i].life -= dt;
    if (w.trackMarks[i].life <= 0) w.trackMarks.splice(i, 1);
  }
  for (let i = w.smokeClouds.length - 1; i >= 0; i--) {
    w.smokeClouds[i].life -= dt;
    if (w.smokeClouds[i].life <= 0) w.smokeClouds.splice(i, 1);
  }
  for (let i = w.floatingTexts.length - 1; i >= 0; i--) {
    w.floatingTexts[i].y -= dt * 22;
    w.floatingTexts[i].life -= dt;
    if (w.floatingTexts[i].life <= 0) w.floatingTexts.splice(i, 1);
  }

  // 6. Victory / Defeat Check
  if (!p.alive) {
    finishBattle('DEFEAT');
  } else if (w.enemies.every((e) => !e.alive)) {
    finishBattle('VICTORY');
  }
}

function finishBattle(outcome) {
  battleState.phase = outcome;
  if (battleState.rafId) {
    cancelAnimationFrame(battleState.rafId);
    battleState.rafId = null;
  }
  soundEngine.stopEngine();
  if (battleState.mountedContainer) {
    renderBattleView(battleState.mountedContainer);
  }
}

/* ==========================================================================
   Canvas Drawing
   ========================================================================== */

function drawTank(ctx, actor) {
  const palette = getTankPalette(actor.tank);

  ctx.save();
  ctx.translate(actor.x, actor.y);

  if (!actor.alive) {
    ctx.rotate(actor.hullAngle);
    ctx.fillStyle = '#292524';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.fillRect(-20, -14, 40, 28);
    ctx.strokeRect(-20, -14, 40, 28);
    ctx.restore();
    return;
  }

  // Hull + Tracks
  ctx.save();
  ctx.rotate(actor.hullAngle);

  // Left & Right Tracks
  ctx.fillStyle = '#1f1e1b';
  ctx.fillRect(-22, -17, 44, 7);
  ctx.fillRect(-22, 10, 44, 7);

  // Tread ticks
  ctx.fillStyle = '#3f3d36';
  const offset = actor.treadOffset % 8;
  for (let tx = -20 + offset; tx < 20; tx += 8) {
    ctx.fillRect(tx, -17, 2, 7);
    ctx.fillRect(tx, 10, 2, 7);
  }

  // Hull body
  ctx.fillStyle = palette.hull;
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-19, -11, 38, 22);
  ctx.strokeRect(-19, -11, 38, 22);

  // Front glacis indicator
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(11, -10, 7, 20);
  ctx.restore();

  // Turret + Main Gun Barrel
  ctx.save();
  ctx.rotate(actor.turretAngle);
  const recoilShift = -actor.recoil;

  // Barrel
  ctx.fillStyle = palette.stroke;
  ctx.fillRect(8 + recoilShift, -2.5, 25, 5);
  ctx.fillStyle = palette.turret;
  ctx.fillRect(14 + recoilShift, -3.5, 7, 7); // Bore evacuator

  // Turret shape
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.lineTo(10, -8);
  ctx.lineTo(13, 0);
  ctx.lineTo(10, 8);
  ctx.lineTo(-13, 10);
  ctx.closePath();
  ctx.fillStyle = palette.turret;
  ctx.fill();
  ctx.strokeStyle = palette.stroke;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Commander cupola
  ctx.beginPath();
  ctx.arc(-4, -3, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = palette.stroke;
  ctx.fill();
  ctx.restore();

  // Overhead HP & Name Tag
  const hpRatio = Math.max(0, actor.hp / actor.maxHp);
  ctx.fillStyle = 'rgba(18, 17, 15, 0.72)';
  ctx.fillRect(-22, -31, 44, 5);
  ctx.fillStyle = actor.isPlayer ? '#84cc16' : '#ef4444';
  ctx.fillRect(-22, -31, 44 * hpRatio, 5);

  ctx.font = '600 11px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = actor.isPlayer ? '#ecfccb' : '#fecaca';
  ctx.fillText(actor.tank.nameZh.split(' ')[0], 0, -36);

  ctx.restore();
}

function renderArenaCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const w = battleState.world;
  if (!ctx || !w) return;

  ctx.save();
  if (w.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * w.shake, (Math.random() - 0.5) * w.shake);
  }

  // Tactical map ground
  ctx.fillStyle = '#262821';
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);

  // Subtle tactical grid lines
  ctx.strokeStyle = 'rgba(246, 243, 236, 0.05)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= ARENA_W; gx += 60) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, ARENA_H);
    ctx.stroke();
  }
  for (let gy = 0; gy <= ARENA_H; gy += 60) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(ARENA_W, gy);
    ctx.stroke();
  }

  // Track marks
  for (const tm of w.trackMarks) {
    ctx.save();
    ctx.translate(tm.x, tm.y);
    ctx.rotate(tm.angle);
    ctx.fillStyle = `rgba(12, 12, 10, ${Math.min(0.45, tm.life / 8)})`;
    ctx.fillRect(-3, -15, 6, 5);
    ctx.fillRect(-3, 10, 6, 5);
    ctx.restore();
  }

  // Obstacles (Concrete bunkers / rock cover)
  for (const ob of w.obstacles) {
    ctx.fillStyle = '#3f3c35';
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
    ctx.strokeStyle = '#6c6659';
    ctx.lineWidth = 2;
    ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
    ctx.fillStyle = 'rgba(246, 243, 236, 0.28)';
    ctx.font = '500 11px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 + 4);
  }

  // Tanks
  for (const e of w.enemies) drawTank(ctx, e);
  drawTank(ctx, w.player);

  // Projectiles
  for (const pr of w.projectiles) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(pr.angle);
    if (pr.type === 'apfsds') {
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-10, -1.6, 18, 3.2);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-14, -1.2, 5, 2.4);
    } else {
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-4, -1, 8, 2);
    }
    ctx.restore();
  }

  // Smoke Clouds
  for (const sm of w.smokeClouds) {
    ctx.beginPath();
    ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(214, 211, 209, ${Math.min(0.58, sm.life / 5)})`;
    ctx.fill();
  }

  // Particles
  for (const pt of w.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating combat callouts
  for (const ft of w.floatingTexts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, ft.life));
    ctx.font = '700 13px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  // Aiming reticle
  if (w.player.alive) {
    ctx.strokeStyle = 'rgba(250, 248, 244, 0.78)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mouse.x, mouse.y, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mouse.x - 16, mouse.y);
    ctx.lineTo(mouse.x - 6, mouse.y);
    ctx.moveTo(mouse.x + 6, mouse.y);
    ctx.lineTo(mouse.x + 16, mouse.y);
    ctx.moveTo(mouse.x, mouse.y - 16);
    ctx.lineTo(mouse.x, mouse.y - 6);
    ctx.moveTo(mouse.x, mouse.y + 6);
    ctx.lineTo(mouse.x, mouse.y + 16);
    ctx.stroke();
  }

  ctx.restore();
}

function updateHudDom() {
  const w = battleState.world;
  if (!w) return;
  const p = w.player;
  const aliveEnemies = w.enemies.filter((e) => e.alive).length;

  const hpEl = document.getElementById('hud-hp');
  const reloadEl = document.getElementById('hud-reload');
  const smokeEl = document.getElementById('hud-smoke');
  const enemyEl = document.getElementById('hud-enemies');
  const apsEl = document.getElementById('hud-aps');

  if (hpEl) hpEl.textContent = `${Math.ceil(p.hp)} / ${p.maxHp}`;
  if (reloadEl) {
    reloadEl.textContent = p.reloadLeft <= 0 ? '裝填完成' : `${p.reloadLeft.toFixed(1)}s`;
  }
  if (smokeEl) smokeEl.textContent = `${p.smokeCharges} / 2`;
  if (enemyEl) enemyEl.textContent = `${aliveEnemies} / ${w.enemies.length}`;
  if (apsEl) {
    apsEl.textContent = !p.stats.hasHardAps
      ? '未配備'
      : p.apsTimer <= 0
        ? '待命'
        : `${Math.ceil(p.apsTimer)}s`;
  }
}

function gameLoop(ts) {
  if (battleState.phase !== 'PLAYING') return;
  const dt = Math.min(0.05, (ts - battleState.lastTs) / 1000 || 0.016);
  battleState.lastTs = ts;

  stepWorld(dt);
  if (battleState.phase === 'PLAYING') {
    const canvas = document.getElementById('battle-canvas');
    if (canvas) renderArenaCanvas(canvas);
    updateHudDom();
    battleState.rafId = requestAnimationFrame(gameLoop);
  }
}

/* ==========================================================================
   View Rendering: Menu, Playing, Paused, Victory / Defeat
   ========================================================================== */

function startMission() {
  initWorld();
  battleState.phase = 'PLAYING';
  soundEngine.startEngine(getTankById(battleState.playerTankId).engine);
  renderBattleView(battleState.mountedContainer);
  battleState.lastTs = performance.now();
  battleState.rafId = requestAnimationFrame(gameLoop);
}

export function renderBattleView(container) {
  battleState.mountedContainer = container;
  const selectedTank = getTankById(battleState.playerTankId);
  const combatStats = computeTankCombatStats(selectedTank);

  if (battleState.phase === 'MENU') {
    soundEngine.stopEngine();
    container.innerHTML = `
      <div class="section-header">
        <div>
          <p class="section-kicker">實戰射擊與動力模擬 · TACTICAL COMBAT SIMULATOR</p>
          <h1 class="section-title">主力戰車實戰演習場</h1>
          <p class="section-subtitle">挑選資料庫中的任意戰車出擊，實時合成柴油／燃氣渦輪引擎聲與履帶行進音效，並依實車口徑、裝甲與主動防禦系統進行 2D 裝甲對戰。</p>
        </div>
      </div>

      <div class="battle-menu-grid">
        <section class="detail-block">
          <h2 class="detail-block-title">01. 選擇出擊戰車與試聽車體音效</h2>
          <div class="battle-select-row">
            <label for="battle-tank-select" class="compare-slot-label">出擊載具型號</label>
            <select id="battle-tank-select" class="select-control">
              ${TANKS.map(
                (t) => `
                <option value="${t.id}" ${t.id === selectedTank.id ? 'selected' : ''}>
                  ${t.nameZh}（${t.country} · ${t.caliberMm}mm · ${t.weightTons.toFixed(1)}t）
                </option>
              `
              ).join('')}
            </select>
          </div>

          <div class="battle-tank-preview">
            <img src="${selectedTank.image}" alt="${selectedTank.nameZh}" referrerpolicy="no-referrer" />
            <div>
              <p class="tank-card-meta">${selectedTank.country} · ${selectedTank.generation}</p>
              <h3>${selectedTank.nameZh}</h3>
              <p class="detail-prose" style="font-size:13px;margin:6px 0 10px;">動力：${selectedTank.engine}</p>
              <dl class="accession-dl" style="padding:12px;">
                <div class="accession-item"><dt>裝甲耐久值</dt><dd class="tabular-nums">${combatStats.maxHp} HP</dd></div>
                <div class="accession-item"><dt>主砲穿甲傷害</dt><dd class="tabular-nums">${combatStats.cannonDmg} DMG</dd></div>
                <div class="accession-item"><dt>裝填時間</dt><dd class="tabular-nums">${combatStats.reloadSec.toFixed(2)} 秒</dd></div>
                <div class="accession-item"><dt>硬殺主動防禦</dt><dd>${combatStats.hasHardAps ? '配備（自動攔截）' : '無（依賴煙幕）'}</dd></div>
              </dl>
              <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm" id="test-engine-btn">試聽引擎啟動聲</button>
                <button type="button" class="btn btn-sm" id="test-cannon-btn">試聽主砲開火聲</button>
              </div>
            </div>
          </div>
        </section>

        <section class="detail-block">
          <h2 class="detail-block-title">02. 選擇演習劇本與操作說明</h2>
          <div class="mission-list">
            ${MISSIONS.map(
              (m) => `
              <button
                type="button"
                class="mission-option ${battleState.missionId === m.id ? 'is-active' : ''}"
                data-mission="${m.id}"
              >
                <strong>${m.name}</strong>
                <span>${m.desc}</span>
              </button>
            `
            ).join('')}
          </div>

          <div class="controls-guide">
            <h3 style="margin:0 0 8px;font-size:15px;">戰車駕駛與射擊操作</h3>
            <ul>
              <li><strong>移動與轉向</strong>：W / A / S / D 或方向鍵（同步觸發引擎加速與履帶聲）</li>
              <li><strong>砲塔瞄準與主砲開火</strong>：移動滑鼠瞄準、點擊左鍵發射 APFSDS 穿甲彈</li>
              <li><strong>同軸機槍連射</strong>：按住滑鼠右鍵或 Shift 鍵</li>
              <li><strong>施放熱煙幕彈</strong>：按 E 鍵（暫時切斷敵軍鎖定與觀瞄）</li>
            </ul>
          </div>

          <div style="margin-top:18px;display:flex;gap:12px;align-items:center;">
            <button type="button" class="btn btn-primary" id="start-battle-btn" style="flex:1;min-height:46px;font-size:15px;">
              開始演習
            </button>
          </div>
        </section>
      </div>
    `;

    document.getElementById('battle-tank-select')?.addEventListener('change', (e) => {
      soundEngine.stopEngine();
      battleState.playerTankId = e.target.value;
      renderBattleView(container);
    });

    container.querySelectorAll('[data-mission]').forEach((btn) => {
      btn.addEventListener('click', () => {
        battleState.missionId = btn.getAttribute('data-mission') || 'skirmish';
        renderBattleView(container);
      });
    });

    document.getElementById('test-engine-btn')?.addEventListener('click', () => {
      if (soundEngine.engineRunning) {
        soundEngine.stopEngine();
      } else {
        soundEngine.startEngine(selectedTank.engine);
        soundEngine.updateEngine(0.55, false);
        setTimeout(() => {
          if (battleState.phase === 'MENU') soundEngine.stopEngine();
        }, 2500);
      }
    });

    document.getElementById('test-cannon-btn')?.addEventListener('click', () => {
      soundEngine.playCannonFire(selectedTank.caliberMm);
    });

    document.getElementById('start-battle-btn')?.addEventListener('click', startMission);
    return;
  }

  // PLAYING / PAUSED / VICTORY / DEFEAT Arena Layout
  const w = battleState.world;
  const p = w.player;
  const isEnd = battleState.phase === 'VICTORY' || battleState.phase === 'DEFEAT';
  const isPaused = battleState.phase === 'PAUSED';
  const acc = w.stats.shotsFired > 0 ? Math.round((w.stats.hitsLanded / w.stats.shotsFired) * 100) : 0;

  container.innerHTML = `
    <div class="battle-hud-bar" aria-label="實戰狀態列">
      <div class="hud-metric">
        <span class="hud-label">操作載具</span>
        <span class="hud-val">${p.tank.nameZh}</span>
      </div>
      <div class="hud-metric">
        <span class="hud-label">裝甲耐久</span>
        <span class="hud-val tabular-nums" id="hud-hp">${Math.ceil(p.hp)} / ${p.maxHp}</span>
      </div>
      <div class="hud-metric">
        <span class="hud-label">主砲裝填</span>
        <span class="hud-val tabular-nums" id="hud-reload">裝填完成</span>
      </div>
      <div class="hud-metric">
        <span class="hud-label">主動防禦</span>
        <span class="hud-val tabular-nums" id="hud-aps">${p.stats.hasHardAps ? '待命' : '未配備'}</span>
      </div>
      <div class="hud-metric">
        <span class="hud-label">煙幕彈 (E)</span>
        <span class="hud-val tabular-nums" id="hud-smoke">${p.smokeCharges} / 2</span>
      </div>
      <div class="hud-metric">
        <span class="hud-label">剩餘敵軍</span>
        <span class="hud-val tabular-nums" id="hud-enemies">${w.enemies.filter((e) => e.alive).length} / ${w.enemies.length}</span>
      </div>
      <div class="hud-actions">
        <button type="button" class="btn btn-sm" id="battle-mute-btn">
          ${soundEngine.muted ? '開啟音效' : '靜音'}
        </button>
        <button type="button" class="btn btn-sm" id="battle-pause-btn">
          ${isPaused ? '繼續演習' : '暫停'}
        </button>
        <button type="button" class="btn btn-sm" id="battle-exit-btn">更換戰車</button>
      </div>
    </div>

    <div class="battle-canvas-stage">
      <canvas id="battle-canvas" width="${ARENA_W}" height="${ARENA_H}" aria-label="2D 戰車實戰演習畫面"></canvas>

      ${
        isPaused
          ? `
        <div class="battle-overlay">
          <div class="battle-overlay-card">
            <h2>演習暫停</h2>
            <p>引擎已轉為待機狀態，可隨時恢復演習或重新選擇裝甲機體。</p>
            <div class="battle-overlay-actions">
              <button type="button" class="btn btn-primary" id="overlay-resume-btn">繼續演習</button>
              <button type="button" class="btn" id="overlay-restart-btn">重新開局</button>
              <button type="button" class="btn" id="overlay-menu-btn">返回選單</button>
            </div>
          </div>
        </div>
      `
          : ''
      }

      ${
        isEnd
          ? `
        <div class="battle-overlay">
          <div class="battle-overlay-card">
            <h2>${battleState.phase === 'VICTORY' ? '演習勝利 · 敵方裝甲部隊已全數癱瘓' : '車體受損過重 · 退出演習'}</h2>
            <dl class="accession-dl" style="margin:14px 0;">
              <div class="accession-item"><dt>擊毀敵車</dt><dd class="tabular-nums">${w.stats.kills} 輛</dd></div>
              <div class="accession-item"><dt>主砲命中率</dt><dd class="tabular-nums">${acc}%（${w.stats.hitsLanded}/${w.stats.shotsFired}）</dd></div>
              <div class="accession-item"><dt>裝甲跳彈次數</dt><dd class="tabular-nums">${w.stats.ricochets} 次</dd></div>
              <div class="accession-item"><dt>歷時</dt><dd class="tabular-nums">${w.stats.elapsedSec.toFixed(1)} 秒</dd></div>
            </dl>
            <div class="battle-overlay-actions">
              <button type="button" class="btn btn-primary" id="overlay-restart-btn">再戰一局</button>
              <button type="button" class="btn" id="overlay-menu-btn">更換戰車</button>
            </div>
          </div>
        </div>
      `
          : ''
      }
    </div>

    <div class="touch-controls-bar" aria-label="觸控與快捷輔助操作">
      <div class="touch-drive-pad">
        <button type="button" class="btn btn-sm" data-touch="left">左轉</button>
        <button type="button" class="btn btn-sm" data-touch="up">前進</button>
        <button type="button" class="btn btn-sm" data-touch="down">倒車</button>
        <button type="button" class="btn btn-sm" data-touch="right">右轉</button>
      </div>
      <div class="touch-fire-pad">
        <button type="button" class="btn btn-primary btn-sm" id="touch-fire-cannon">發射主砲</button>
        <button type="button" class="btn btn-sm" data-touch="mg">同軸機槍</button>
        <button type="button" class="btn btn-sm" id="touch-smoke-btn">施放煙幕 (E)</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById('battle-canvas');
  if (canvas) {
    renderArenaCanvas(canvas);
    updateHudDom();

    const updateMousePos = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * ARENA_W;
      mouse.y = ((clientY - rect.top) / rect.height) * ARENA_H;
    };

    canvas.addEventListener('mousemove', (e) => updateMousePos(e.clientX, e.clientY));
    canvas.addEventListener('mousedown', (e) => {
      updateMousePos(e.clientX, e.clientY);
      if (e.button === 0) mouse.downLeft = true;
      if (e.button === 2) mouse.downRight = true;
    });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches[0]) {
        updateMousePos(e.touches[0].clientX, e.touches[0].clientY);
        if (battleState.phase === 'PLAYING' && battleState.world?.player.alive) {
          fireMainCannon(battleState.world.player);
        }
      }
    }, { passive: true });
  }

  document.getElementById('battle-mute-btn')?.addEventListener('click', () => {
    soundEngine.setMuted(!soundEngine.muted);
    const btn = document.getElementById('battle-mute-btn');
    if (btn) btn.textContent = soundEngine.muted ? '開啟音效' : '靜音';
  });

  document.getElementById('battle-pause-btn')?.addEventListener('click', () => {
    if (battleState.phase === 'PLAYING') {
      battleState.phase = 'PAUSED';
      if (battleState.rafId) cancelAnimationFrame(battleState.rafId);
      soundEngine.stopEngine();
      renderBattleView(container);
    } else if (battleState.phase === 'PAUSED') {
      battleState.phase = 'PLAYING';
      soundEngine.startEngine(selectedTank.engine);
      renderBattleView(container);
      battleState.lastTs = performance.now();
      battleState.rafId = requestAnimationFrame(gameLoop);
    }
  });

  document.getElementById('battle-exit-btn')?.addEventListener('click', () => {
    cleanupBattleView();
    battleState.phase = 'MENU';
    renderBattleView(container);
  });

  document.getElementById('overlay-resume-btn')?.addEventListener('click', () => {
    battleState.phase = 'PLAYING';
    soundEngine.startEngine(selectedTank.engine);
    renderBattleView(container);
    battleState.lastTs = performance.now();
    battleState.rafId = requestAnimationFrame(gameLoop);
  });

  document.getElementById('overlay-restart-btn')?.addEventListener('click', startMission);
  document.getElementById('overlay-menu-btn')?.addEventListener('click', () => {
    cleanupBattleView();
    battleState.phase = 'MENU';
    renderBattleView(container);
  });

  // Touch / Button Driving & Firing Controls
  container.querySelectorAll('[data-touch]').forEach((btn) => {
    const dir = btn.getAttribute('data-touch');
    const setFlag = (val) => {
      if (dir && dir in touchInput) touchInput[dir] = val;
    };
    btn.addEventListener('mousedown', () => setFlag(true));
    btn.addEventListener('mouseup', () => setFlag(false));
    btn.addEventListener('mouseleave', () => setFlag(false));
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      setFlag(true);
    });
    btn.addEventListener('touchend', () => setFlag(false));
  });

  document.getElementById('touch-fire-cannon')?.addEventListener('click', () => {
    if (battleState.phase === 'PLAYING' && battleState.world?.player.alive) {
      fireMainCannon(battleState.world.player);
    }
  });

  document.getElementById('touch-smoke-btn')?.addEventListener('click', deploySmoke);
}

/* ==========================================================================
   Global Keyboard & Mouse Listeners for Battle Mode
   ========================================================================== */

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouse.downLeft = false;
  if (e.button === 2) mouse.downRight = false;
});

window.addEventListener('keydown', (e) => {
  if (battleState.phase !== 'PLAYING') return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);
  if (e.code === 'KeyE') {
    deploySmoke();
  } else if (e.code === 'Space') {
    if (battleState.world?.player.alive) fireMainCannon(battleState.world.player);
  } else if (e.code === 'KeyP') {
    battleState.phase = 'PAUSED';
    if (battleState.rafId) cancelAnimationFrame(battleState.rafId);
    soundEngine.stopEngine();
    if (battleState.mountedContainer) renderBattleView(battleState.mountedContainer);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});
