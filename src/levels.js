(function (root) {
  const EB = (root.EclipseBolometer = root.EclipseBolometer || {});

  const LEVELS = [
    {
      id: 1,
      name: "West Balcony",
      subtitle: "Tutorial dome: aim your beam at 2 hidden heat sources before tiles crumble.",
      hint: "Move with A/D, jump with W or Space, and aim your mouse beam at pink heat spots!",
      timeLimit: 90,
      spawn: { x: 80, y: 420 },
      platforms: [
        { x: 30, y: 470, w: 220, h: 20, crumble: false },
        { x: 290, y: 400, w: 140, h: 20, crumble: true },
        { x: 470, y: 330, w: 160, h: 20, crumble: false },
        { x: 670, y: 260, w: 180, h: 20, crumble: false }
      ],
      heats: [
        { x: 360, y: 290, label: "Heat Alpha" },
        { x: 760, y: 170, label: "Heat Beta" }
      ],
      penumbras: []
    },
    {
      id: 2,
      name: "Solar Sweep",
      subtitle: "Creeping solar penumbras sweep across the chamber! Time your jumps.",
      hint: "Stay out of the orange solar penumbra beams while mapping 3 heat sources!",
      timeLimit: 80,
      spawn: { x: 70, y: 420 },
      platforms: [
        { x: 30, y: 470, w: 170, h: 20, crumble: false },
        { x: 240, y: 405, w: 120, h: 20, crumble: true },
        { x: 410, y: 340, w: 120, h: 20, crumble: true },
        { x: 580, y: 275, w: 130, h: 20, crumble: false },
        { x: 740, y: 205, w: 130, h: 20, crumble: true },
        { x: 160, y: 230, w: 140, h: 20, crumble: false }
      ],
      heats: [
        { x: 230, y: 145, label: "North Core" },
        { x: 470, y: 240, label: "Mid Core" },
        { x: 800, y: 120, label: "East Core" }
      ],
      penumbras: [
        { x1: 220, x2: 780, w: 95, period: 7.0, phase: 0 }
      ]
    },
    {
      id: 3,
      name: "Umbra Arch",
      subtitle: "High balconies with crumbling bridges and a sweeping penumbra.",
      hint: "Cracked orange tiles fall 2 seconds after you step on them—keep moving!",
      timeLimit: 80,
      spawn: { x: 450, y: 420 },
      platforms: [
        { x: 360, y: 470, w: 180, h: 20, crumble: false },
        { x: 180, y: 395, w: 130, h: 20, crumble: true },
        { x: 590, y: 395, w: 130, h: 20, crumble: true },
        { x: 70, y: 300, w: 130, h: 20, crumble: false },
        { x: 700, y: 300, w: 130, h: 20, crumble: false },
        { x: 260, y: 215, w: 150, h: 20, crumble: true },
        { x: 490, y: 215, w: 150, h: 20, crumble: true }
      ],
      heats: [
        { x: 135, y: 200, label: "West Lens" },
        { x: 450, y: 125, label: "Apex Lens" },
        { x: 765, y: 200, label: "East Lens" }
      ],
      penumbras: [
        { x1: 120, x2: 780, w: 105, period: 6.2, phase: 0 }
      ]
    },
    {
      id: 4,
      name: "Twin Mirrors",
      subtitle: "Two solar penumbras cross the dome. Map all 4 heat sources!",
      hint: "Wait for the penumbra beam to pass before jumping onto cracked tiles.",
      timeLimit: 85,
      spawn: { x: 75, y: 420 },
      platforms: [
        { x: 30, y: 470, w: 140, h: 20, crumble: false },
        { x: 210, y: 410, w: 110, h: 20, crumble: true },
        { x: 370, y: 350, w: 120, h: 20, crumble: false },
        { x: 540, y: 290, w: 110, h: 20, crumble: true },
        { x: 700, y: 230, w: 150, h: 20, crumble: false },
        { x: 430, y: 185, w: 130, h: 20, crumble: true },
        { x: 170, y: 225, w: 130, h: 20, crumble: false }
      ],
      heats: [
        { x: 235, y: 140, label: "Mirror 1" },
        { x: 495, y: 105, label: "Mirror 2" },
        { x: 775, y: 145, label: "Mirror 3" },
        { x: 430, y: 270, label: "Mirror 4" }
      ],
      penumbras: [
        { x1: 140, x2: 520, w: 85, period: 5.8, phase: 0 },
        { x1: 420, x2: 810, w: 85, period: 5.8, phase: 2.9 }
      ]
    },
    {
      id: 5,
      name: "Dark Zenith",
      subtitle: "Steep vertical climb with fast crumbling steps.",
      hint: "Climb to the top balcony and scan all 4 heat sources!",
      timeLimit: 85,
      spawn: { x: 80, y: 420 },
      platforms: [
        { x: 30, y: 470, w: 150, h: 20, crumble: false },
        { x: 230, y: 415, w: 105, h: 20, crumble: true },
        { x: 390, y: 360, w: 105, h: 20, crumble: true },
        { x: 550, y: 305, w: 105, h: 20, crumble: false },
        { x: 710, y: 250, w: 130, h: 20, crumble: true },
        { x: 510, y: 185, w: 120, h: 20, crumble: true },
        { x: 290, y: 145, w: 140, h: 20, crumble: false },
        { x: 80, y: 185, w: 130, h: 20, crumble: true }
      ],
      heats: [
        { x: 145, y: 105, label: "Zenith W" },
        { x: 360, y: 75, label: "Zenith N" },
        { x: 600, y: 220, label: "Zenith M" },
        { x: 775, y: 160, label: "Zenith E" }
      ],
      penumbras: [
        { x1: 120, x2: 790, w: 100, period: 5.4, phase: 0 },
        { x1: 790, x2: 120, w: 80, period: 6.4, phase: 1.5 }
      ]
    },
    {
      id: 6,
      name: "Total Eclipse",
      subtitle: "Final dome! Map all 5 heat sources under twin sweeping penumbras.",
      hint: "Use every balcony and aim your bolometer beam cleanly!",
      timeLimit: 95,
      spawn: { x: 450, y: 420 },
      platforms: [
        { x: 370, y: 470, w: 160, h: 20, crumble: false },
        { x: 190, y: 405, w: 115, h: 20, crumble: true },
        { x: 595, y: 405, w: 115, h: 20, crumble: true },
        { x: 60, y: 325, w: 120, h: 20, crumble: false },
        { x: 720, y: 325, w: 120, h: 20, crumble: false },
        { x: 220, y: 245, w: 120, h: 20, crumble: true },
        { x: 560, y: 245, w: 120, h: 20, crumble: true },
        { x: 385, y: 170, w: 130, h: 20, crumble: false }
      ],
      heats: [
        { x: 120, y: 235, label: "Corona 1" },
        { x: 280, y: 160, label: "Corona 2" },
        { x: 450, y: 85, label: "Corona 3" },
        { x: 620, y: 160, label: "Corona 4" },
        { x: 780, y: 235, label: "Corona 5" }
      ],
      penumbras: [
        { x1: 90, x2: 470, w: 95, period: 5.2, phase: 0 },
        { x1: 430, x2: 810, w: 95, period: 5.2, phase: 2.6 }
      ]
    }
  ];

  EB.LEVELS = LEVELS;
})(typeof globalThis !== "undefined" ? globalThis : window);
