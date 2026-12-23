(function (root) {
  const EB = (root.EclipseBolometer = root.EclipseBolometer || {});

  EB.CONSTANTS = {
    CANVAS_WIDTH: 900,
    CANVAS_HEIGHT: 540,
    GRAVITY: 760,
    MOVE_SPEED: 235,
    JUMP_SPEED: 430,
    PLAYER_W: 24,
    PLAYER_H: 30,
    PLAYER_MAX_HEARTS: 3,
    CRUMBLE_TIME: 2.0,
    RESPAWN_TIME: 4.0,
    BEAM_RANGE: 230,
    BEAM_HALF_ANGLE: 0.28,
    HEAT_SCAN_RATE: 85,
    COLORS: {
      skyBg: "#0a0c18",
      domeArch: "#151930",
      platSolid: "#334155",
      platTop: "#64748b",
      platCrumble: "#c2410c",
      platCrumbleTop: "#fb923c",
      heatHidden: "#fb7185",
      heatMapped: "#4ade80",
      beamFill: "rgba(56, 189, 248, 0.24)",
      penumbraFill: "rgba(245, 158, 11, 0.28)",
      penumbraStroke: "#fbbf24"
    }
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
