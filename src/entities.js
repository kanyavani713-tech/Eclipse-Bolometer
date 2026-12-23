(function (root) {
  const EB = (root.EclipseBolometer = root.EclipseBolometer || {});

  function createLevelState(levelDef) {
    const C = EB.CONSTANTS;
    return {
      level: levelDef,
      elapsed: 0,
      timeLeft: levelDef.timeLimit,
      player: {
        x: levelDef.spawn.x,
        y: levelDef.spawn.y,
        w: C.PLAYER_W,
        h: C.PLAYER_H,
        vx: 0,
        vy: 0,
        onGround: false,
        hearts: C.PLAYER_MAX_HEARTS,
        invulnTimer: 0,
        aimAngle: -0.4
      },
      platforms: levelDef.platforms.map((p) => ({
        ...p,
        state: "solid", // "solid" | "crumbling" | "fallen"
        timer: 0
      })),
      heats: levelDef.heats.map((h, idx) => ({
        id: idx,
        x: h.x,
        y: h.y,
        r: 15,
        label: h.label,
        progress: 0,
        mapped: false
      })),
      penumbras: (levelDef.penumbras || []).map((pn) => ({
        ...pn,
        x: pn.x1
      })),
      particles: [],
      floatingTexts: []
    };
  }

  function addFloatingText(state, x, y, text, color = "#fde68a") {
    state.floatingTexts.push({ x, y, text, color, life: 1.2, maxLife: 1.2 });
  }

  function spawnBurst(state, x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const spd = 35 + Math.random() * 75;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function updatePlatforms(state, dt, sound) {
    const C = EB.CONSTANTS;
    state.platforms.forEach((plat) => {
      if (!plat.crumble) return;
      if (plat.state === "crumbling") {
        plat.timer -= dt;
        if (plat.timer <= 0) {
          plat.state = "fallen";
          plat.timer = C.RESPAWN_TIME;
          sound.playCrumble();
          spawnBurst(state, plat.x + plat.w / 2, plat.y + 10, "#fb923c", 10);
        }
      } else if (plat.state === "fallen") {
        plat.timer -= dt;
        if (plat.timer <= 0) {
          plat.state = "solid";
          plat.timer = 0;
        }
      }
    });
  }

  function updatePlayer(state, input, dt, sound) {
    const C = EB.CONSTANTS;
    const p = state.player;
    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);

    let dir = 0;
    if (input.left) dir -= 1;
    if (input.right) dir += 1;
    p.vx = dir * C.MOVE_SPEED;

    if (input.jump && p.onGround) {
      p.vy = -C.JUMP_SPEED;
      p.onGround = false;
      sound.playJump();
    }

    p.vy += C.GRAVITY * dt;
    p.x = Math.max(0, Math.min(C.CANVAS_WIDTH - p.w, p.x + p.vx * dt));

    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;

    // One-way landing on solid/crumbling platforms
    if (p.vy >= 0) {
      for (let i = 0; i < state.platforms.length; i++) {
        const plat = state.platforms[i];
        if (plat.state === "fallen") continue;
        const horizOverlap = p.x + p.w > plat.x + 2 && p.x < plat.x + plat.w - 2;
        if (horizOverlap && prevBottom <= plat.y + 6 && p.y + p.h >= plat.y) {
          p.y = plat.y - p.h;
          p.vy = 0;
          p.onGround = true;
          if (plat.crumble && plat.state === "solid") {
            plat.state = "crumbling";
            plat.timer = C.CRUMBLE_TIME;
          }
          break;
        }
      }
    }

    // Fall off bottom -> respawn on spawn balcony and lose 1 heart
    if (p.y > C.CANVAS_HEIGHT + 30) {
      p.x = state.level.spawn.x;
      p.y = state.level.spawn.y;
      p.vx = 0;
      p.vy = 0;
      if (p.invulnTimer <= 0) {
        p.hearts = Math.max(0, p.hearts - 1);
        p.invulnTimer = 1.5;
        sound.playHurt();
        addFloatingText(state, p.x + p.w / 2, p.y - 12, "Fell! -1 Heart", "#fb7185");
      }
    }
  }

  function updateBeamAndPenumbras(state, dt, sound, onScore) {
    const C = EB.CONSTANTS;
    const p = state.player;
    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;

    // Scan hidden heat sources inside bolometer cone
    state.heats.forEach((h) => {
      if (h.mapped) return;
      const dx = h.x - cx;
      const dy = h.y - cy;
      const dist = Math.hypot(dx, dy);
      if (dist <= C.BEAM_RANGE) {
        let diff = Math.atan2(dy, dx) - p.aimAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= C.BEAM_HALF_ANGLE) {
          h.progress = Math.min(100, h.progress + C.HEAT_SCAN_RATE * dt);
          if (h.progress >= 100) {
            h.mapped = true;
            sound.playHeatMapped();
            spawnBurst(state, h.x, h.y, "#4ade80", 16);
            addFloatingText(state, h.x, h.y - 18, `${h.label} Mapped! +200`, "#4ade80");
            onScore(200);
          }
        }
      }
    });

    // Update sweeping solar penumbras
    state.penumbras.forEach((pn) => {
      const u = 0.5 - 0.5 * Math.cos(((state.elapsed + pn.phase) / pn.period) * Math.PI * 2);
      pn.x = pn.x1 + (pn.x2 - pn.x1) * u;

      if (p.invulnTimer <= 0 && cx >= pn.x - pn.w / 2 && cx <= pn.x + pn.w / 2) {
        p.hearts = Math.max(0, p.hearts - 1);
        p.invulnTimer = 1.6;
        sound.playHurt();
        spawnBurst(state, cx, cy, "#fbbf24", 12);
        addFloatingText(state, cx, cy - 16, "Solar Burn! -1 Heart", "#fb7185");
      }
    });
  }

  function updateEffects(state, dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 24 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  EB.Entities = {
    createLevelState,
    addFloatingText,
    spawnBurst,
    updatePlatforms,
    updatePlayer,
    updateBeamAndPenumbras,
    updateEffects
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
