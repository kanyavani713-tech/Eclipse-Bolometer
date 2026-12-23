(function (root) {
  const EB = (root.EclipseBolometer = root.EclipseBolometer || {});

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
    }

    drawChamber(ctx) {
      const C = EB.CONSTANTS;
      ctx.fillStyle = C.COLORS.skyBg;
      ctx.fillRect(0, 0, C.CANVAS_WIDTH, C.CANVAS_HEIGHT);

      // Observatory dome arch silhouette
      ctx.save();
      ctx.strokeStyle = C.COLORS.domeArch;
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(C.CANVAS_WIDTH / 2, C.CANVAS_HEIGHT + 40, 460, Math.PI, 0);
      ctx.stroke();
      ctx.restore();
    }

    drawPlatforms(ctx, state) {
      const C = EB.CONSTANTS;
      state.platforms.forEach((plat) => {
        if (plat.state === "fallen") {
          ctx.save();
          ctx.strokeStyle = "rgba(251, 146, 60, 0.25)";
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
          ctx.restore();
          return;
        }

        ctx.save();
        if (plat.crumble) {
          const blink = plat.state === "crumbling" && Math.floor(state.elapsed * 14) % 2 === 0;
          ctx.fillStyle = blink ? "#fde047" : C.COLORS.platCrumble;
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          ctx.fillStyle = C.COLORS.platCrumbleTop;
          ctx.fillRect(plat.x, plat.y, plat.w, 5);
          if (plat.state === "crumbling") {
            ctx.fillStyle = "#fff7ed";
            ctx.font = "bold 11px Segoe UI, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(plat.timer.toFixed(1) + "s", plat.x + plat.w / 2, plat.y - 6);
          }
        } else {
          ctx.fillStyle = C.COLORS.platSolid;
          ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
          ctx.fillStyle = C.COLORS.platTop;
          ctx.fillRect(plat.x, plat.y, plat.w, 5);
        }
        ctx.restore();
      });
    }

    drawHeatsAndPenumbras(ctx, state) {
      const C = EB.CONSTANTS;

      // Solar penumbras
      state.penumbras.forEach((pn) => {
        ctx.save();
        ctx.fillStyle = C.COLORS.penumbraFill;
        ctx.fillRect(pn.x - pn.w / 2, 0, pn.w, C.CANVAS_HEIGHT);
        ctx.strokeStyle = C.COLORS.penumbraStroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(pn.x - pn.w / 2, 0, pn.w, C.CANVAS_HEIGHT);
        ctx.fillStyle = "#fde68a";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("SOLAR PENUMBRA", pn.x, 22);
        ctx.restore();
      });

      // Hidden heat sources
      state.heats.forEach((h) => {
        ctx.save();
        const r = h.r + Math.sin(state.elapsed * 4 + h.id) * 2;
        ctx.fillStyle = h.mapped ? "rgba(74, 222, 128, 0.25)" : "rgba(251, 113, 133, 0.25)";
        ctx.beginPath();
        ctx.arc(h.x, h.y, r + 8, 0, Math.PI * 2);
        ctx.fill();

        // Scan progress ring
        if (!h.mapped && h.progress > 0) {
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(
            h.x,
            h.y,
            h.r + 5,
            -Math.PI / 2,
            -Math.PI / 2 + (Math.PI * 2 * h.progress) / 100
          );
          ctx.stroke();
        }

        ctx.fillStyle = h.mapped ? C.COLORS.heatMapped : C.COLORS.heatHidden;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r - 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#f8fafc";
        ctx.font = "bold 11px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(h.mapped ? "OK" : h.label, h.x, h.y - h.r - 8);
        ctx.restore();
      });
    }

    drawPlayerAndBeam(ctx, state) {
      const C = EB.CONSTANTS;
      const p = state.player;
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;

      // Bolometer aim cone
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(p.aimAngle);
      ctx.fillStyle = C.COLORS.beamFill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, C.BEAM_RANGE, -C.BEAM_HALF_ANGLE, C.BEAM_HALF_ANGLE);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Player sprite
      if (p.invulnTimer <= 0 || Math.floor(p.invulnTimer * 12) % 2 === 0) {
        ctx.save();
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x, p.y, p.w, p.h);

        // Visor
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(p.x + 5, p.y + 6, p.w - 10, 7);
        ctx.restore();
      }

      // Particles & floating texts
      state.particles.forEach((pt) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      state.floatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.5));
        ctx.fillStyle = ft.color;
        ctx.font = "bold 14px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });
    }

    render(state) {
      const ctx = this.ctx;
      this.drawChamber(ctx);
      this.drawPlatforms(ctx, state);
      this.drawHeatsAndPenumbras(ctx, state);
      this.drawPlayerAndBeam(ctx, state);
    }
  }

  EB.Renderer = Renderer;
})(typeof globalThis !== "undefined" ? globalThis : window);
