(function (root) {
  const EB = (root.EclipseBolometer = root.EclipseBolometer || {});

  class EclipseGame {
    constructor() {
      this.canvas = document.getElementById("game-canvas");
      this.renderer = new EB.Renderer(this.canvas);
      this.hud = new EB.HudController(document);
      this.sound = new EB.SoundManager();

      this.levels = EB.LEVELS;
      this.levelIndex = 0;
      this.score = 0;
      this.levelStartScore = 0;
      this.mode = "menu";
      this.state = EB.Entities.createLevelState(this.levels[0]);

      this.input = {
        left: false,
        right: false,
        jump: false
      };

      this.lastTime = 0;
      this.bindEvents();
      this.hud.updateHud(this.state, this.score, this.levels.length);
      this.renderer.render(this.state);
      this.showStartMenu();

      requestAnimationFrame((ts) => this.loop(ts));
    }

    bindEvents() {
      window.addEventListener("keydown", (e) => this.onKeyDown(e));
      window.addEventListener("keyup", (e) => this.onKeyUp(e));

      this.canvas.addEventListener("pointermove", (e) => this.onPointerMove(e));
      this.canvas.addEventListener("pointerdown", (e) => this.onPointerMove(e));

      this.hud.el.btnRestart.addEventListener("click", () => this.restartLevel());
      this.hud.el.btnMute.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.hud.setMuteLabel(muted);
      });
      this.hud.el.btnLevels.addEventListener("click", () => this.showLevelSelect());
    }

    onKeyDown(e) {
      const k = e.key.toLowerCase();
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
        e.preventDefault();
      }
      if (k === "a" || k === "arrowleft") this.input.left = true;
      if (k === "d" || k === "arrowright") this.input.right = true;
      if (k === "w" || k === "arrowup" || k === " ") this.input.jump = true;

      if (this.mode === "playing" && k === "r") {
        this.restartLevel();
      } else if (
        this.mode !== "playing" &&
        k === "enter" &&
        this.hud.el.btnPrimary &&
        this.hud.el.btnPrimary.onclick
      ) {
        this.hud.el.btnPrimary.onclick();
      }
    }

    onKeyUp(e) {
      const k = e.key.toLowerCase();
      if (k === "a" || k === "arrowleft") this.input.left = false;
      if (k === "d" || k === "arrowright") this.input.right = false;
      if (k === "w" || k === "arrowup" || k === " ") this.input.jump = false;
    }

    onPointerMove(e) {
      if (this.mode !== "playing") return;
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) * this.canvas.width) / rect.width;
      const my = ((e.clientY - rect.top) * this.canvas.height) / rect.height;
      const p = this.state.player;
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      p.aimAngle = Math.atan2(my - cy, mx - cx);
    }

    addScore(points) {
      this.score += points;
    }

    loadLevel(idx, keepScore = false) {
      this.levelIndex = Math.max(0, Math.min(this.levels.length - 1, idx));
      if (!keepScore) this.score = 0;
      this.levelStartScore = this.score;
      this.state = EB.Entities.createLevelState(this.levels[this.levelIndex]);
      this.mode = "playing";
      this.hud.hideOverlay();
      this.hud.updateHud(this.state, this.score, this.levels.length);
    }

    restartLevel() {
      this.sound.ensureContext();
      this.score = this.levelStartScore;
      this.loadLevel(this.levelIndex, true);
    }

    showStartMenu() {
      this.mode = "menu";
      this.hud.showOverlay({
        tag: "G1256 • PLATFORMER • EASY",
        title: "Eclipse Bolometer",
        desc: "Jump across dark observatory balconies and aim your bolometer beam to map every hidden heat source!",
        showTips: true,
        showLevels: false,
        primaryLabel: "Start Dome 1",
        onPrimary: () => {
          this.sound.ensureContext();
          this.loadLevel(0, false);
        },
        secondaryLabel: "Choose Dome",
        onSecondary: () => this.showLevelSelect()
      });
    }

    showLevelSelect() {
      this.mode = "paused";
      this.hud.showOverlay({
        tag: "DOME SELECT • 6 STAGES",
        title: "Choose a Dome",
        desc: "Pick any observatory dome to play.",
        showTips: false,
        showLevels: true,
        levels: this.levels,
        onSelectLevel: (idx) => {
          this.sound.ensureContext();
          this.loadLevel(idx, false);
        },
        primaryLabel: "Back to Current",
        onPrimary: () => {
          this.mode = "playing";
          this.hud.hideOverlay();
        }
      });
    }

    handleWin() {
      const timeBonus = Math.ceil(this.state.timeLeft) * 5;
      this.addScore(timeBonus);
      this.hud.updateHud(this.state, this.score, this.levels.length);
      this.sound.playWin();

      const isFinal = this.levelIndex === this.levels.length - 1;
      if (isFinal) {
        this.mode = "victory";
        this.hud.showOverlay({
          tag: "ALL 6 DOMES MAPPED",
          title: "Eclipse Mastered!",
          desc: `You mapped every heat source across the observatory! Final Score: ${this.score}`,
          showTips: false,
          primaryLabel: "Play Again",
          onPrimary: () => this.loadLevel(0, false),
          secondaryLabel: "Choose Dome",
          onSecondary: () => this.showLevelSelect()
        });
        return;
      }

      this.mode = "won";
      const nextNum = this.levelIndex + 2;
      this.hud.showOverlay({
        tag: `DOME ${this.state.level.id} COMPLETE`,
        title: `${this.state.level.name} Mapped!`,
        desc: `Time bonus: +${timeBonus} • Total Score: ${this.score}`,
        showTips: false,
        primaryLabel: `Next: Dome ${nextNum}`,
        onPrimary: () => this.loadLevel(this.levelIndex + 1, true),
        secondaryLabel: "Replay Dome",
        onSecondary: () => this.restartLevel()
      });
    }

    handleLose(reason) {
      this.mode = "lost";
      this.sound.playLose();
      this.hud.showOverlay({
        tag: `DOME ${this.state.level.id} FAILED`,
        title: "Survey Lost!",
        desc: `${reason} Score: ${this.score}`,
        showTips: false,
        primaryLabel: "Restart Dome",
        onPrimary: () => this.restartLevel(),
        secondaryLabel: "Choose Dome",
        onSecondary: () => this.showLevelSelect()
      });
    }

    update(dt) {
      const state = this.state;
      state.elapsed += dt;
      state.timeLeft = Math.max(0, state.timeLeft - dt);

      EB.Entities.updatePlatforms(state, dt, this.sound);
      EB.Entities.updatePlayer(state, this.input, dt, this.sound);
      EB.Entities.updateBeamAndPenumbras(state, dt, this.sound, (pts) => this.addScore(pts));
      EB.Entities.updateEffects(state, dt);

      this.hud.updateHud(state, this.score, this.levels.length);

      if (state.heats.every((h) => h.mapped)) {
        this.handleWin();
        return;
      }

      if (state.player.hearts <= 0) {
        this.handleLose("You ran out of shield hearts.");
      } else if (state.timeLeft <= 0) {
        this.handleLose("The timer ran out.");
      }
    }

    loop(ts) {
      if (!this.lastTime) this.lastTime = ts;
      const dt = Math.min(0.05, (ts - this.lastTime) / 1000);
      this.lastTime = ts;

      if (this.mode === "playing") {
        this.update(dt);
      }

      this.renderer.render(this.state);
      requestAnimationFrame((nextTs) => this.loop(nextTs));
    }
  }

  EB.EclipseGame = EclipseGame;

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    window.addEventListener("DOMContentLoaded", () => {
      root.eclipseGame = new EclipseGame();
    });
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
