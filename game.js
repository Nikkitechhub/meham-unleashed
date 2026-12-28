
"use strict";

/* =========================================================
   MAYHEM UNLEASHED
   Main Game Engine
========================================================= */

const $ = (id) => document.getElementById(id);

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const random = (min, max) => min + Math.random() * (max - min);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* =========================================================
   CONFIGURATION
========================================================= */

const CONFIG = {
  gravity: 1750,
  acceleration: 490,
  braking: 900,
  airControl: 2.1,
  maxSpeed: 660,
  worldLength: 18000,
  coinValue: 10,
  saveKey: "mayhem_unleashed_save_v3"
};

const WORLDS = {
  forest: {
    name: "WILD FOREST",
    sky: ["#6ba5bb", "#c7d8c1"],
    ground: "#4d693c",
    groundDark: "#283b28",
    accent: "#8bd16b",
    gravity: 1,
    grip: 1,
    unlock: 0,
    obstacles: ["rock", "log", "crate"],
    weather: "clear"
  },

  desert: {
    name: "SCORCHING DESERT",
    sky: ["#d47c43", "#f3c27d"],
    ground: "#c18a4e",
    groundDark: "#80542e",
    accent: "#f6d06b",
    gravity: 1,
    grip: .94,
    unlock: 500,
    obstacles: ["rock", "cactus", "crate"],
    weather: "heat"
  },

  snow: {
    name: "FROZEN PEAKS",
    sky: ["#517b9b", "#c8e0eb"],
    ground: "#dce8e9",
    groundDark: "#8eaebc",
    accent: "#8be8ff",
    gravity: 1.04,
    grip: .72,
    unlock: 1200,
    obstacles: ["ice", "rock", "snowman"],
    weather: "snow"
  },

  volcano: {
    name: "VOLCANO RUN",
    sky: ["#431d2c", "#d75b34"],
    ground: "#49312e",
    groundDark: "#251b20",
    accent: "#ff733b",
    gravity: 1.12,
    grip: 1.05,
    unlock: 2200,
    obstacles: ["rock", "lava", "crate"],
    weather: "ash"
  },

  canyon: {
    name: "DEATH CANYON",
    sky: ["#63433e", "#d89b69"],
    ground: "#a76a49",
    groundDark: "#593b34",
    accent: "#f2a26d",
    gravity: 1.08,
    grip: .96,
    unlock: 3500,
    obstacles: ["rock", "crate", "log"],
    weather: "wind"
  },

  neon: {
    name: "NEON CITY",
    sky: ["#10152e", "#353a70"],
    ground: "#25283d",
    groundDark: "#101320",
    accent: "#52e8ed",
    gravity: .96,
    grip: 1.08,
    unlock: 5000,
    obstacles: ["barrier", "crate", "rock"],
    weather: "night"
  }
};

const CARS = [
  {
    id: "iron",
    name: "IRON BEAST",
    className: "CLASS A · STARTER",
    description: "A reliable machine for new racers.",
    speed: 50,
    accel: 52,
    handling: 58,
    armor: 62,
    price: 0,
    color: "#ff6b25",
    scale: 1
  },
  {
    id: "thunder",
    name: "THUNDER X",
    className: "CLASS B · SPEED",
    description: "A powerful machine built for speed.",
    speed: 78,
    accel: 75,
    handling: 55,
    armor: 48,
    price: 800,
    color: "#e7c44d",
    scale: 1.04
  },
  {
    id: "reaper",
    name: "MUD REAPER",
    className: "CLASS B · OFFROAD",
    description: "Heavy traction for unforgiving tracks.",
    speed: 60,
    accel: 68,
    handling: 82,
    armor: 76,
    price: 1400,
    color: "#56a76c",
    scale: 1.08
  },
  {
    id: "night",
    name: "NIGHT FURY",
    className: "CLASS C · ELITE",
    description: "An elite machine with balanced power.",
    speed: 88,
    accel: 84,
    handling: 80,
    armor: 70,
    price: 2200,
    color: "#8b69e8",
    scale: 1.02
  },
  {
    id: "crusher",
    name: "TITAN CRUSHER",
    className: "CLASS C · HEAVY",
    description: "A massive truck with serious armor.",
    speed: 65,
    accel: 70,
    handling: 66,
    armor: 96,
    price: 3000,
    color: "#d84d4d",
    scale: 1.2
  },
  {
    id: "phantom",
    name: "PHANTOM GT",
    className: "CLASS D · PRO",
    description: "Precision engineering for expert racers.",
    speed: 96,
    accel: 92,
    handling: 88,
    armor: 65,
    price: 4200,
    color: "#43b9d5",
    scale: 1
  },
  {
    id: "inferno",
    name: "INFERNO",
    className: "CLASS D · EXTREME",
    description: "A high-performance racing monster.",
    speed: 98,
    accel: 96,
    handling: 86,
    armor: 85,
    price: 5500,
    color: "#f05a32",
    scale: 1.12
  },
  {
    id: "apocalypse",
    name: "APOCALYPSE",
    className: "CLASS X · LEGEND",
    description: "The ultimate off-road machine.",
    speed: 100,
    accel: 100,
    handling: 100,
    armor: 100,
    price: 7500,
    color: "#d6d9e0",
    scale: 1.16
  }
];

const PAINTS = {
  orange: "#ff6b25",
  red: "#ed3b43",
  blue: "#268eea",
  green: "#4cce80",
  purple: "#a66bf0"
};

/* =========================================================
   SAVE DATA
========================================================= */

function createDefaultSave() {
  return {
    coins: 500,
    gems: 0,
    bestDistance: 0,
    races: 0,
    totalDistance: 0,
    selectedCar: 0,
    selectedWorld: "forest",
    selectedPaint: "orange",
    unlockedCars: ["iron"],
    unlockedWorlds: ["forest"],
    upgrades: {
      engine: 1,
      suspension: 1,
      tires: 1,
      armor: 1
    },
    missions: [],
    settings: {
      sound: true,
      music: false,
      shake: true,
      quality: "high",
      volume: 65
    }
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(CONFIG.saveKey);
    if (!raw) return createDefaultSave();

    const parsed = JSON.parse(raw);
    const base = createDefaultSave();

    return {
      ...base,
      ...parsed,
      upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
      settings: { ...base.settings, ...(parsed.settings || {}) },
      unlockedCars: Array.isArray(parsed.unlockedCars)
        ? parsed.unlockedCars
        : ["iron"],
      unlockedWorlds: Array.isArray(parsed.unlockedWorlds)
        ? parsed.unlockedWorlds
        : ["forest"],
      missions: Array.isArray(parsed.missions)
        ? parsed.missions
        : []
    };
  } catch (error) {
    console.warn("Save data could not be loaded:", error);
    return createDefaultSave();
  }
}

let save = loadSave();

function saveGame() {
  try {
    localStorage.setItem(CONFIG.saveKey, JSON.stringify(save));
  } catch (error) {
    console.warn("Save data could not be stored:", error);
    showToast("SAVE UNAVAILABLE");
  }
}

/* =========================================================
   GLOBAL STATE
========================================================= */

const state = {
  screen: "home",
  selectedCarIndex: save.selectedCar || 0,
  selectedWorld: save.selectedWorld || "forest",
  raceRunning: false,
  paused: false,
  lastFrame: 0,
  showcaseTime: 0,
  toastTimer: null,
  notificationTimer: null,
  soundContext: null
};

const game = {
  x: 120,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  angularVelocity: 0,
  wheelRotation: 0,
  camera: 0,
  speed: 0,
  distance: 0,
  coins: 0,
  score: 0,
  fuel: 100,
  nitro: 100,
  damage: 0,
  airtime: 0,
  flipAngle: 0,
  flips: 0,
  combo: 0,
  comboTimer: 0,
  grounded: false,
  wasGrounded: false,
  jumpRequested: false,
  nitroActive: false,
  finished: false,
  worldTime: 0,
  particles: [],
  objects: [],
  collectibles: [],
  decorations: [],
  keys: {},
  input: {
    gas: false,
    brake: false,
    jump: false,
    nitro: false
  }
};

let canvas;
let ctx;
let showcaseCanvas;
let showcaseCtx;
let garageCanvas;
let garageCtx;
let canvasWidth = 900;
let canvasHeight = 520;

/* =========================================================
   SCREEN MANAGEMENT
========================================================= */

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  const target = $(id);
  if (target) target.classList.add("active");

  state.screen = id;

  if (id === "gameScreen") {
    resizeGameCanvas();
  }

  if (id === "garage") {
    drawGarage();
  }

  if (id === "home") {
    drawShowcase();
  }
}

function showToast(message) {
  const toast = $("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

function notify(message, duration = 1400) {
  const el = $("raceNotification");
  if (!el) return;

  el.textContent = message;
  clearTimeout(state.notificationTimer);

  state.notificationTimer = setTimeout(() => {
    el.textContent = "";
  }, duration);
}

/* =========================================================
   AUDIO
========================================================= */

function getAudioContext() {
  if (!state.soundContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return null;

    state.soundContext = new AudioContextClass();
  }

  if (state.soundContext.state === "suspended") {
    state.soundContext.resume();
  }

  return state.soundContext;
}

function playTone(frequency, duration = .12, type = "sine", volume = .05) {
  if (!save.settings.sound) return;

  const audio = getAudioContext();
  if (!audio) return;

  const oscillator = audio.createOscillator();
  const gain = audio.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, audio.currentTime);

  gain.gain.setValueAtTime(
    volume * (save.settings.volume / 100),
    audio.currentTime
  );

  gain.gain.exponentialRampToValueAtTime(
    .001,
    audio.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audio.destination);

  oscillator.start();
  oscillator.stop(audio.currentTime + duration);
}

function playCoinSound() {
  playTone(740, .08, "sine", .045);
  setTimeout(() => playTone(980, .1, "sine", .035), 55);
}

function playCrashSound() {
  playTone(90, .24, "sawtooth", .09);
}

function playJumpSound() {
  playTone(250, .15, "triangle", .06);
}

function playNitroSound() {
  playTone(120, .22, "sawtooth", .04);
}

/* =========================================================
   CANVAS SETUP
========================================================= */

function resizeGameCanvas() {
  if (!canvas || !ctx) return;

  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = Math.max(1, Math.floor(rect.width * ratio));
  canvas.height = Math.max(1, Math.floor(rect.height * ratio));

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  canvasWidth = rect.width;
  canvasHeight = rect.height;
}

window.addEventListener("resize", () => {
  resizeGameCanvas();
  drawGarage();
  drawShowcase();
});

/* =========================================================
   VEHICLE DATA AND GARAGE
========================================================= */

function getCurrentCar() {
  return CARS[state.selectedCarIndex] || CARS[0];
}

function getCarColor(car = getCurrentCar()) {
  if (car.id === "iron" || save.selectedCar === state.selectedCarIndex) {
    return PAINTS[save.selectedPaint] || car.color;
  }
  return car.color;
}

function isCarUnlocked(car) {
  return save.unlockedCars.includes(car.id);
}

function refreshGarage() {
  const car = getCurrentCar();
  const unlocked = isCarUnlocked(car);

  $("vehicleName").textContent = car.name;
  $("vehicleClass").textContent = car.className;
  $("vehicleDescription").textContent = car.description;

  const stats = [
    ["speed", car.speed],
    ["accel", car.accel],
    ["handling", car.handling],
    ["armor", car.armor]
  ];

  stats.forEach(([name, value]) => {
    const bar = $("car" + name.charAt(0).toUpperCase() + name.slice(1) + "Stat");
    const text = $("car" + name.charAt(0).toUpperCase() + name.slice(1) + "Value");

    if (bar) bar.style.width = value + "%";
    if (text) text.textContent = value;
  });

  $("selectCarBtn").textContent = unlocked
    ? (save.selectedCar === state.selectedCarIndex ? "SELECTED" : "SELECT VEHICLE")
    : `UNLOCK · ${car.price} ◆`;

  $("selectCarBtn").disabled =
    !unlocked && save.coins < car.price;

  drawGarage();
}

function changeCar(direction) {
  state.selectedCarIndex =
    (state.selectedCarIndex + direction + CARS.length) % CARS.length;

  refreshGarage();
}

function selectCurrentCar() {
  const car = getCurrentCar();

  if (!isCarUnlocked(car)) {
    if (save.coins < car.price) {
      showToast("NOT ENOUGH COINS");
      return;
    }

    save.coins -= car.price;
    save.unlockedCars.push(car.id);
    showToast(car.name + " UNLOCKED!");
    playTone(850, .18, "triangle", .06);
  }

  save.selectedCar = state.selectedCarIndex;
  saveGame();
  refreshGarage();
  updateMenuStats();
  showToast("VEHICLE SELECTED");
}

function upgradeCost(level) {
  return 120 * level * level;
}

function upgrade(type) {
  const level = save.upgrades[type];

  if (level >= 5) {
    showToast("MAXIMUM LEVEL REACHED");
    return;
  }

  const cost = upgradeCost(level);

  if (save.coins < cost) {
    showToast("NOT ENOUGH COINS");
    return;
  }

  save.coins -= cost;
  save.upgrades[type]++;

  saveGame();
  refreshUpgradeUI();
  updateMenuStats();
  playTone(650, .12, "triangle", .05);
  showToast(type.toUpperCase() + " UPGRADED");
}

function refreshUpgradeUI() {
  ["engine", "suspension", "tires", "armor"].forEach(type => {
    const level = save.upgrades[type];
    const el = $(type + "Level");
    const button = $(type + "UpgradeBtn");

    if (el) el.textContent = `LEVEL ${level} / 5`;

    if (button) {
      button.textContent = level >= 5
        ? "MAX"
        : `UPGRADE · ${upgradeCost(level)}`;
      button.disabled = level >= 5 || save.coins < upgradeCost(level);
    }
  });

  $("garageCoins").textContent = save.coins;
}

function repairTruck() {
  if (save.coins < 100) {
    showToast("NOT ENOUGH COINS");
    return;
  }

  save.coins -= 100;
  saveGame();
  refreshUpgradeUI();
  updateMenuStats();
  showToast("WORKSHOP SERVICE COMPLETE");
}

function selectPaint(paint) {
  if (!PAINTS[paint]) return;

  save.selectedPaint = paint;
  saveGame();

  document.querySelectorAll(".paint-swatch").forEach(swatch => {
    swatch.classList.toggle(
      "active",
      swatch.dataset.paint === paint
    );
  });

  drawGarage();
}

/* =========================================================
   TRUCK DRAWING
========================================================= */

function drawTruck(target, x, y, scale = 1, angle = 0, car = getCurrentCar()) {
  target.save();
  target.translate(x, y);
  target.rotate(angle);
  target.scale(scale * car.scale, scale);

  const color = getCarColor(car);

  // Shadow
  target.fillStyle = "rgba(0,0,0,.28)";
  target.beginPath();
  target.ellipse(0, 34, 105, 17, 0, 0, Math.PI * 2);
  target.fill();

  // Rear suspension
  target.strokeStyle = "#252b31";
  target.lineWidth = 7;
  target.beginPath();
  target.moveTo(-65, 12);
  target.lineTo(-55, 27);
  target.moveTo(65, 12);
  target.lineTo(55, 27);
  target.stroke();

  // Wheels
  const wheelPositions = [-58, 60];

  wheelPositions.forEach(wx => {
    target.fillStyle = "#101317";
    target.beginPath();
    target.arc(wx, 28, 29, 0, Math.PI * 2);
    target.fill();

    target.strokeStyle = "#69727a";
    target.lineWidth = 5;
    target.beginPath();
    target.arc(wx, 28, 19, 0, Math.PI * 2);
    target.stroke();

    target.fillStyle = "#c4cbd0";
    target.beginPath();
    target.arc(wx, 28, 8, 0, Math.PI * 2);
    target.fill();

    target.strokeStyle = "#30383e";
    target.lineWidth = 3;

    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      target.beginPath();
      target.moveTo(wx + Math.cos(a) * 10, 28 + Math.sin(a) * 10);
      target.lineTo(wx + Math.cos(a) * 18, 28 + Math.sin(a) * 18);
      target.stroke();
    }
  });

  // Main chassis
  target.fillStyle = "#202a32";
  target.fillRect(-93, -11, 184, 25);

  // Body
  target.fillStyle = color;
  target.beginPath();
  target.moveTo(-92, -13);
  target.lineTo(-82, -44);
  target.lineTo(-43, -56);
  target.lineTo(29, -56);
  target.lineTo(57, -39);
  target.lineTo(91, -29);
  target.lineTo(94, -7);
  target.lineTo(-92, -7);
  target.closePath();
  target.fill();

  // Body highlights
  target.strokeStyle = "rgba(255,255,255,.38)";
  target.lineWidth = 2;
  target.beginPath();
  target.moveTo(-79, -42);
  target.lineTo(-40, -52);
  target.lineTo(28, -52);
  target.stroke();

  // Cabin
  target.fillStyle = "#1a2732";
  target.beginPath();
  target.moveTo(-35, -52);
  target.lineTo(-20, -84);
  target.lineTo(29, -84);
  target.lineTo(49, -48);
  target.closePath();
  target.fill();

  // Windows
  target.fillStyle = "#8ad5e5";
  target.globalAlpha = .7;
  target.beginPath();
  target.moveTo(-15, -78);
  target.lineTo(-7, -78);
  target.lineTo(-7, -57);
  target.lineTo(-30, -57);
  target.closePath();
  target.fill();

  target.beginPath();
  target.moveTo(0, -78);
  target.lineTo(25, -78);
  target.lineTo(39, -57);
  target.lineTo(0, -57);
  target.closePath();
  target.fill();
  target.globalAlpha = 1;

  // Front bumper
  target.fillStyle = "#303941";
  target.fillRect(77, -15, 24, 13);

  // Headlights
  target.fillStyle = "#fff3c0";
  target.fillRect(78, -34, 10, 8);

  // Side details
  target.fillStyle = "rgba(0,0,0,.22)";
  target.fillRect(-70, -8, 40, 5);
  target.fillRect(20, -8, 35, 5);

  // Roof light
  target.fillStyle = "#ffcc66";
  target.fillRect(-3, -91, 24, 7);

  // Branding stripe
  target.fillStyle = "rgba(255,255,255,.18)";
  target.fillRect(-82, -25, 156, 5);

  target.restore();
}

function drawGarage() {
  if (!garageCanvas || !garageCtx) return;

  const width = garageCanvas.clientWidth || 900;
  const height = width * (520 / 900);

  garageCanvas.width = width * 1.5;
  garageCanvas.height = height * 1.5;

  garageCtx.setTransform(1.5, 0, 0, 1.5, 0, 0);

  const w = width;
  const h = height;
  const g = garageCtx;

  g.clearRect(0, 0, w, h);

  const gradient = g.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#172432");
  gradient.addColorStop(1, "#0b1118");
  g.fillStyle = gradient;
  g.fillRect(0, 0, w, h);

  for (let i = 0; i < 12; i++) {
    g.strokeStyle = "rgba(255,255,255,.035)";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(i * w / 11, 0);
    g.lineTo(i * w / 11, h);
    g.stroke();
  }

  g.fillStyle = "rgba(255,107,37,.12)";
  g.beginPath();
  g.ellipse(w / 2, h * .75, w * .32, 25, 0, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#26313b";
  g.fillRect(0, h * .78, w, h * .22);

  g.strokeStyle = "rgba(255,255,255,.12)";
  g.beginPath();
  g.moveTo(0, h * .78);
  g.lineTo(w, h * .78);
  g.stroke();

  drawTruck(g, w / 2, h * .68, Math.min(w / 600, 1.1), 0);

  g.fillStyle = "rgba(255,255,255,.05)";
  g.font = "800 11px Rajdhani";
  g.fillText("MAYHEM MOTORSPORTS", 16, 22);
}

function drawShowcase() {
  if (!showcaseCanvas || !showcaseCtx) return;

  const w = showcaseCanvas.width;
  const h = showcaseCanvas.height;
  const g = showcaseCtx;

  g.clearRect(0, 0, w, h);

  const gradient = g.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "rgba(18,30,42,.1)");
  gradient.addColorStop(1, "rgba(10,16,24,.65)");

  g.fillStyle = gradient;
  g.fillRect(0, 0, w, h);

  const t = state.showcaseTime;

  // Horizon glow
  const glow = g.createRadialGradient(
    w * .52, h * .58, 10,
    w * .52, h * .58, 320
  );
  glow.addColorStop(0, "rgba(255,107,37,.17)");
  glow.addColorStop(1, "rgba(255,107,37,0)");

  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);

  // Ground
  g.fillStyle = "#202d2c";
  g.beginPath();
  g.moveTo(0, h * .72);

  for (let x = 0; x <= w; x += 15) {
    const y = h * .72 + Math.sin(x * .012 + t) * 12;
    g.lineTo(x, y);
  }

  g.lineTo(w, h);
  g.lineTo(0, h);
  g.closePath();
  g.fill();

  // Distant mountain shapes
  g.fillStyle = "rgba(40,62,70,.55)";
  g.beginPath();
  g.moveTo(0, h * .68);
  g.lineTo(w * .18, h * .37);
  g.lineTo(w * .32, h * .64);
  g.lineTo(w * .49, h * .33);
  g.lineTo(w * .73, h * .66);
  g.lineTo(w * .88, h * .4);
  g.lineTo(w, h * .65);
  g.lineTo(w, h);
  g.lineTo(0, h);
  g.fill();

  drawTruck(
    g,
    w * .53,
    h * .68 + Math.sin(t * 2) * 4,
    1.25,
    Math.sin(t) * .025
  );
}

/* =========================================================
   WORLD TERRAIN
========================================================= */

function terrainHeight(x) {
  const world = WORLDS[save.selectedWorld] || WORLDS.forest;

  const base = canvasHeight * .73;
  const waveA = Math.sin(x * .0022) * 30;
  const waveB = Math.sin(x * .0061 + 1.7) * 17;
  const waveC = Math.sin(x * .0008 + .5) * 40;

  // Smooth ramps at repeatable intervals
  const segment = 760;
  const local = ((x % segment) + segment) % segment;
  const ramp = Math.exp(-Math.pow((local - 470) / 95, 2)) * 70;

  const hills = waveA + waveB + waveC;
  const worldOffset = world.weather === "snow" ? -8 : 0;

  return base + hills - ramp + worldOffset;
}

function terrainSlope(x) {
  const step = 3;
  return (terrainHeight(x + step) - terrainHeight(x - step)) / (step * 2);
}

function drawTerrain() {
  const world = WORLDS[save.selectedWorld];
  const camera = game.camera;

  const groundY = canvasHeight * .72;

  const sky = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  sky.addColorStop(0, world.sky[0]);
  sky.addColorStop(1, world.sky[1]);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  drawBackgroundMountains(world);

  // Ground fill
  ctx.beginPath();
  ctx.moveTo(0, canvasHeight);

  for (let sx = 0; sx <= canvasWidth + 10; sx += 8) {
    const worldX = camera + sx;
    ctx.lineTo(sx, terrainHeight(worldX));
  }

  ctx.lineTo(canvasWidth, canvasHeight);
  ctx.closePath();

  ctx.fillStyle = world.ground;
  ctx.fill();

  // Ground edge
  ctx.beginPath();

  for (let sx = 0; sx <= canvasWidth + 10; sx += 8) {
    const worldX = camera + sx;
    const y = terrainHeight(worldX);
    if (sx === 0) ctx.moveTo(sx, y);
    else ctx.lineTo(sx, y);
  }

  ctx.strokeStyle = world.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Soil layers
  ctx.fillStyle = world.groundDark;

  for (let i = 0; i < 4; i++) {
    ctx.globalAlpha = .18 - i * .025;
    ctx.beginPath();

    for (let sx = 0; sx <= canvasWidth + 10; sx += 12) {
      const worldX = camera + sx;
      const y = terrainHeight(worldX) + 18 + i * 20;
      if (sx === 0) ctx.moveTo(sx, y);
      else ctx.lineTo(sx, y);
    }

    ctx.lineTo(canvasWidth, canvasHeight);
    ctx.lineTo(0, canvasHeight);
    ctx.closePath();
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function drawBackgroundMountains(world) {
  const offset = game.camera * .16;

  ctx.save();

  for (let layer = 0; layer < 3; layer++) {
    const parallax = offset * (layer + 1) * .35;
    const height = canvasHeight * (.3 + layer * .08);

    ctx.fillStyle = layer === 0
      ? "rgba(20,35,50,.18)"
      : layer === 1
        ? "rgba(20,35,40,.25)"
        : "rgba(15,25,32,.2)";

    ctx.beginPath();
    ctx.moveTo(0, canvasHeight);

    for (let x = -50; x <= canvasWidth + 80; x += 40) {
      const wx = x + parallax;
      const y = height +
        Math.sin(wx * .004 + layer) * 28 +
        Math.sin(wx * .009) * 12;

      ctx.lineTo(x, y);
    }

    ctx.lineTo(canvasWidth, canvasHeight);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();

  // Distant sun
  ctx.fillStyle = "rgba(255,238,195,.48)";
  ctx.beginPath();
  ctx.arc(canvasWidth * .78, canvasHeight * .19, 35, 0, Math.PI * 2);
  ctx.fill();
}

/* =========================================================
   RACE OBJECTS
========================================================= */

function createRaceObjects() {
  game.objects = [];
  game.collectibles = [];
  game.decorations = [];

  for (let x = 500; x < CONFIG.worldLength; x += random(260, 430)) {
    const type = Math.random() < .3
      ? "ramp"
      : random(0, 1) > .5
        ? "obstacle"
        : "fuel";

    if (type === "ramp") {
      game.objects.push({
        type: "ramp",
        x,
        width: 100,
        height: 38,
        used: false
      });
    } else if (type === "obstacle") {
      const list = WORLDS[save.selectedWorld].obstacles;

      game.objects.push({
        type: list[Math.floor(Math.random() * list.length)],
        x,
        width: 40,
        height: random(25, 50),
        used: false
      });
    } else {
      game.objects.push({
        type: "fuel",
        x,
        width: 26,
        height: 32,
        used: false
      });
    }
  }

  for (let x = 350; x < CONFIG.worldLength; x += random(150, 230)) {
    const y = terrainHeight(x) - random(70, 130);

    game.collectibles.push({
      x,
      y,
      taken: false,
      phase: random(0, Math.PI * 2)
    });
  }

  for (let x = 0; x < CONFIG.worldLength; x += random(180, 300)) {
    game.decorations.push({
      x,
      type: Math.random() > .5 ? "tree" : "bush",
      size: random(.7, 1.35)
    });
  }
}

function drawWorldObjects() {
  const world = WORLDS[save.selectedWorld];

  game.decorations.forEach(item => {
    const sx = item.x - game.camera;
    if (sx < -100 || sx > canvasWidth + 100) return;

    const ground = terrainHeight(item.x);

    ctx.save();
    ctx.translate(sx, ground);

    if (item.type === "tree") {
      ctx.fillStyle = "#46382b";
      ctx.fillRect(-5, -55 * item.size, 10, 55 * item.size);

      ctx.fillStyle = save.selectedWorld === "snow"
        ? "#dcebf1"
        : save.selectedWorld === "desert"
          ? "#78813b"
          : "#315c3b";

      ctx.beginPath();
      ctx.arc(0, -65 * item.size, 28 * item.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = world.groundDark;
      ctx.beginPath();
      ctx.ellipse(0, -8, 22 * item.size, 11 * item.size, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  });

  game.objects.forEach(item => {
    if (item.used) return;

    const sx = item.x - game.camera;
    if (sx < -100 || sx > canvasWidth + 100) return;

    const ground = terrainHeight(item.x);

    ctx.save();
    ctx.translate(sx, ground);

    if (item.type === "ramp") {
      ctx.fillStyle = "#d77a35";
      ctx.beginPath();
      ctx.moveTo(-item.width / 2, 0);
      ctx.lineTo(item.width / 2, 0);
      ctx.lineTo(item.width / 2, -item.height);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#ffd18c";
      ctx.lineWidth = 3;
      ctx.stroke();
    } else if (item.type === "fuel") {
      ctx.fillStyle = "#d93636";
      ctx.fillRect(-12, -30, 24, 29);
      ctx.fillStyle = "#fff";
      ctx.fillRect(-5, -37, 10, 8);
      ctx.fillStyle = "#ffd4d4";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("F", -4, -11);
    } else {
      drawObstacle(item);
    }

    ctx.restore();
  });

  game.collectibles.forEach(item => {
    if (item.taken) return;

    const sx = item.x - game.camera;
    if (sx < -40 || sx > canvasWidth + 40) return;

    const bob = Math.sin(game.worldTime * 4 + item.phase) * 5;

    ctx.save();
    ctx.translate(sx, item.y + bob);

    ctx.fillStyle = "#ffd35a";
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fff2b5";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#8d5b16";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("$", 0, 4);

    ctx.restore();
  });
}

function drawObstacle(item) {
  const color = item.type === "cactus"
    ? "#4e9b57"
    : item.type === "ice"
      ? "#a5eaff"
      : item.type === "lava"
        ? "#fa5b2b"
        : "#777e85";

  ctx.fillStyle = color;

  if (item.type === "cactus") {
    ctx.fillRect(-8, -item.height, 16, item.height);
    ctx.fillRect(-20, -item.height * .65, 12, 7);
    ctx.fillRect(8, -item.height * .8, 12, 7);
  } else {
    ctx.beginPath();
    ctx.moveTo(-item.width / 2, 0);
    ctx.lineTo(-item.width / 3, -item.height);
    ctx.lineTo(item.width / 4, -item.height * .8);
    ctx.lineTo(item.width / 2, 0);
    ctx.closePath();
    ctx.fill();
  }
}

/* =========================================================
   PARTICLE SYSTEM
========================================================= */

function addParticles(x, y, count, color, speed = 120) {
  const quality = save.settings.quality;
  const multiplier = quality === "low" ? .35 : quality === "medium" ? .65 : 1;
  const amount = Math.max(1, Math.floor(count * multiplier));

  for (let i = 0; i < amount; i++) {
    game.particles.push({
      x,
      y,
      vx: random(-speed, speed),
      vy: random(-speed, speed),
      life: random(.25, .8),
      maxLife: .8,
      size: random(2, 7),
      color
    });
  }

  if (game.particles.length > 350) {
    game.particles.splice(0, game.particles.length - 350);
  }
}

function updateParticles(dt) {
  game.particles.forEach(p => {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 350 * dt;
    p.life -= dt;
  });

  game.particles = game.particles.filter(p => p.life > 0);
}

function drawParticles() {
  game.particles.forEach(p => {
    const alpha = clamp(p.life / p.maxLife, 0, 1);

    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(
      p.x - game.camera,
      p.y,
      p.size * alpha,
      0,
      Math.PI * 2
    );
    ctx.fill();
  });

  ctx.globalAlpha = 1;
}

/* =========================================================
   GAME INITIALIZATION
========================================================= */

function startGame() {
  const world = WORLDS[state.selectedWorld];

  if (!world) {
    showToast("WORLD NOT AVAILABLE");
    return;
  }

  if (!save.unlockedWorlds.includes(state.selectedWorld)) {
    showToast("WORLD LOCKED");
    return;
  }

  if (!isCarUnlocked(getCurrentCar())) {
    state.selectedCarIndex = save.selectedCar;
  }

  Object.assign(game, {
    x: 120,
    y: 0,
    vx: 0,
    vy: 0,
    angle: 0,
    angularVelocity: 0,
    wheelRotation: 0,
    camera: 0,
    speed: 0,
    distance: 0,
    coins: 0,
    score: 0,
    fuel: 100,
    nitro: 100,
    damage: 0,
    airtime: 0,
    flipAngle: 0,
    flips: 0,
    combo: 0,
    comboTimer: 0,
    grounded: false,
    wasGrounded: false,
    jumpRequested: false,
    nitroActive: false,
    finished: false,
    worldTime: 0,
    particles: [],
    keys: {},
    input: {
      gas: false,
      brake: false,
      jump: false,
      nitro: false
    }
  });

  game.y = terrainHeight(game.x) - 45;

  createRaceObjects();

  state.paused = false;
  state.raceRunning = true;

  $("raceWorldName").textContent = world.name;
  $("objectiveText").textContent = "Travel 500 meters";
  $("objectiveProgress").textContent = "0 / 500m";

  updateHUD();
  showScreen("gameScreen");
  resizeGameCanvas();

  notify("3... 2... 1... GO!", 1800);
  playTone(440, .15, "triangle", .05);

  state.lastFrame = performance.now();
  requestAnimationFrame(gameLoop);
}

/* =========================================================
   PHYSICS
========================================================= */

function getVehicleStats() {
  const car = getCurrentCar();
  const upgrades = save.upgrades;

  return {
    maxSpeed: CONFIG.maxSpeed * (.65 + car.speed / 100 * .7) *
      (1 + (upgrades.engine - 1) * .08),

    acceleration: CONFIG.acceleration *
      (.7 + car.accel / 100 * .6) *
      (1 + (upgrades.engine - 1) * .1),

    grip: (.65 + car.handling / 100 * .55) *
      (1 + (upgrades.tires - 1) * .1),

    armor: (car.armor / 100) *
      (1 + (upgrades.armor - 1) * .15),

    suspension: 1 + (upgrades.suspension - 1) * .13
  };
}

function updatePhysics(dt) {
  const stats = getVehicleStats();
  const world = WORLDS[save.selectedWorld];

  const gas = game.input.gas || game.keys.ArrowRight || game.keys.KeyD;
  const brake = game.input.brake || game.keys.ArrowLeft || game.keys.KeyA;
  const jump = game.input.jump || game.keys.Space || game.keys.ArrowUp;
  const nitro = game.input.nitro || game.keys.ShiftLeft || game.keys.ShiftRight;

  const maxSpeed = stats.maxSpeed;

  if (gas && game.fuel > 0) {
    game.vx += stats.acceleration * dt;
    game.fuel -= dt * .65;
  }

  if (brake) {
    game.vx -= CONFIG.braking * dt;
  }

  game.nitroActive = Boolean(nitro && game.nitro > 0 && gas);

  if (game.nitroActive) {
    game.vx += 950 * dt;
    game.nitro -= 24 * dt;
    game.fuel -= 1.2 * dt;
  } else {
    game.nitro += 5 * dt;
  }

  game.nitro = clamp(game.nitro, 0, 100);
  game.fuel = clamp(game.fuel, 0, 100);

  const surfaceGrip = world.grip * stats.grip;
  const friction = game.grounded ? 1.6 * surfaceGrip : .18;

  if (!gas && !brake) {
    game.vx *= Math.max(0, 1 - friction * dt);
  }

  game.vx = clamp(game.vx, -100, maxSpeed * (game.nitroActive ? 1.35 : 1));

  const wasGrounded = game.grounded;
  game.wasGrounded = wasGrounded;

  const slope = terrainSlope(game.x);
  const ground = terrainHeight(game.x);

  const wheelOffset = 31;
  const wheelWorldY = game.y + wheelOffset;

  if (wheelWorldY >= ground && game.vy >= 0) {
    game.y = ground - wheelOffset;

    if (!game.grounded && game.airtime > .25) {
      landTruck();
    }

    game.grounded = true;
    game.vy = 0;

    const targetAngle = Math.atan(slope);
    const angleDifference = normalizeAngle(targetAngle - game.angle);

    game.angularVelocity += angleDifference * 12 * dt;
    game.angularVelocity *= Math.max(0, 1 - 7 * dt);
    game.angle += game.angularVelocity * dt;

    if (gas) {
      game.vx += slope * -60 * dt;
    }

    if (jump && !game.keys.jumpHeld && game.fuel > 0) {
      game.vy = -570 * stats.suspension;
      game.grounded = false;
      game.airtime = 0;
      game.keys.jumpHeld = true;
      playJumpSound();
      addParticles(game.x, ground, 12, "#d5c0a0", 100);
    }
  } else {
    game.grounded = false;

    game.vy += CONFIG.gravity * world.gravity * dt;
    game.y += game.vy * dt;

    if (jump) {
      game.angularVelocity -= CONFIG.airControl * dt;
    }

    if (game.input.brake || brake) {
      game.angularVelocity += CONFIG.airControl * dt;
    }

    game.angularVelocity *= Math.max(0, 1 - .4 * dt);
    game.angle += game.angularVelocity * dt;

    game.airtime += dt;
    game.flipAngle += game.angularVelocity * dt;
  }

  if (!jump) {
    game.keys.jumpHeld = false;
  }

  game.x += game.vx * dt;
  game.distance = Math.max(0, game.x - 120);
  game.speed = Math.abs(game.vx) * .32;
  game.wheelRotation += game.vx * dt / 25;

  game.camera = lerp(
    game.camera,
    Math.max(0, game.x - canvasWidth * .25),
    Math.min(1, dt * 4)
  );

  if (game.comboTimer > 0) {
    game.comboTimer -= dt;
    if (game.comboTimer <= 0) game.combo = 0;
  }

  if (game.fuel <= 0 && game.speed < 15) {
    endGame("OUT OF FUEL");
  }

  if (game.damage >= 100) {
    endGame("VEHICLE DESTROYED");
  }

  if (game.x >= CONFIG.worldLength) {
    endGame("RACE COMPLETE");
  }
}

function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function landTruck() {
  const totalRotation = Math.abs(game.flipAngle);
  const completedFlips = Math.floor(totalRotation / (Math.PI * 2));

  if (completedFlips > 0) {
    game.flips += completedFlips;

    const reward = completedFlips * 150;
    game.score += reward;
    game.coins += completedFlips * 5;

    game.combo++;
    game.comboTimer = 3;

    notify(completedFlips + " FLIP BONUS! +" + reward);
    updateCombo();
  } else if (Math.abs(normalizeAngle(game.angle)) > 1.05) {
    crashTruck();
  } else {
    addParticles(game.x, game.y + 30, 8, "#d4c1a4", 80);
  }

  game.airtime = 0;
  game.flipAngle = 0;
}

/* =========================================================
   COLLISIONS AND PICKUPS
========================================================= */

function checkObjectCollisions() {
  const truckX = game.x;
  const truckY = game.y;

  game.objects.forEach(item => {
    if (item.used) return;

    const dx = Math.abs(truckX - item.x);
    if (dx > 75) return;

    const ground = terrainHeight(item.x);

    if (item.type === "ramp") {
      if (dx < 65 && game.grounded && game.vx > 120) {
        item.used = true;
        game.vy = -430 - game.vx * .25;
        game.grounded = false;
        game.airtime = 0;
        game.flipAngle = 0;

        notify("RAMP JUMP!");
        addParticles(item.x, ground, 15, "#d99b58", 130);
        playJumpSound();
      }
      return;
    }

    if (item.type === "fuel") {
      if (dx < 48 && Math.abs(truckY - ground) < 85) {
        item.used = true;
        game.fuel = clamp(game.fuel + 28, 0, 100);
        game.score += 100;
        notify("FUEL +28");
        playCoinSound();
      }
      return;
    }

    if (dx < 45 && Math.abs(truckY - ground) < 80) {
      item.used = true;
      crashTruck();
      game.vx *= .68;
    }
  });

  game.collectibles.forEach(item => {
    if (item.taken) return;

    const dx = Math.abs(game.x - item.x);
    const dy = Math.abs(game.y - item.y);

    if (dx < 34 && dy < 65) {
      item.taken = true;
      game.coins += CONFIG.coinValue;
      game.score += 50;
      playCoinSound();
      addParticles(item.x, item.y, 8, "#ffd35a", 100);
      updateHUD();
    }
  });
}

function crashTruck() {
  const stats = getVehicleStats();
  const damageAmount = 13 * (1 - stats.armor * .55);

  game.damage = clamp(game.damage + damageAmount, 0, 100);
  game.vy = Math.min(game.vy, -160);
  game.angularVelocity += random(-2.5, 2.5);

  addParticles(game.x, game.y, 18, "#c5c5c5", 180);
  playCrashSound();

  if (save.settings.shake) {
    document.body.classList.remove("screen-shake");
    void document.body.offsetWidth;
    document.body.classList.add("screen-shake");

    setTimeout(() => {
      document.body.classList.remove("screen-shake");
    }, 250);
  }

  $("damageOverlay").style.opacity = ".8";
  setTimeout(() => {
    $("damageOverlay").style.opacity = "0";
  }, 160);

  notify("IMPACT!");
}

/* =========================================================
   HUD
========================================================= */

function updateHUD() {
  $("speedValue").textContent = Math.round(game.speed);
  $("distanceValue").textContent = Math.floor(game.distance) + "m";
  $("coinValue").textContent = game.coins;

  $("fuelBar").style.width = game.fuel + "%";
  $("nitroBar").style.width = game.nitro + "%";
  $("damageBar").style.width = (100 - game.damage) + "%";

  $("objectiveProgress").textContent =
    Math.min(500, Math.floor(game.distance)) + " / 500m";

  $("objectiveText").textContent =
    game.distance >= 500 ? "Objective complete!" : "Travel 500 meters";
}

function updateCombo() {
  const combo = $("comboDisplay");
  $("comboValue").textContent = "x" + Math.max(1, game.combo);
  combo.classList.add("show");
}

/* =========================================================
   DRAW THE RACE
========================================================= */

function drawTruckInRace() {
  const screenX = game.x - game.camera;
  const screenY = game.y;

  ctx.save();

  if (game.nitroActive) {
    ctx.fillStyle = "rgba(66,215,255,.85)";
    ctx.beginPath();
    ctx.moveTo(screenX - 80, screenY + 3);
    ctx.lineTo(screenX - 135 - random(0, 18), screenY + 12);
    ctx.lineTo(screenX - 80, screenY + 17);
    ctx.closePath();
    ctx.fill();
  }

  drawTruck(
    ctx,
    screenX,
    screenY,
    .78,
    game.angle
  );

  ctx.restore();
}

function drawRace() {
  if (!ctx) return;

  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  drawTerrain();
  drawWorldObjects();
  drawTruckInRace();
  drawParticles();

  // Progress marker
  const progress = clamp(game.distance / CONFIG.worldLength, 0, 1);

  ctx.fillStyle = "rgba(0,0,0,.25)";
  ctx.fillRect(0, canvasHeight - 5, canvasWidth, 5);

  ctx.fillStyle = "#ff873b";
  ctx.fillRect(0, canvasHeight - 5, canvasWidth * progress, 5);

  // World-specific weather
  drawWeather();
}

function drawWeather() {
  const weather = WORLDS[save.selectedWorld].weather;

  if (weather === "clear" || weather === "heat" || weather === "night") {
    return;
  }

  const count = save.settings.quality === "low" ? 12 : 35;

  ctx.save();

  for (let i = 0; i < count; i++) {
    const x = (i * 83 + game.worldTime * 90) % canvasWidth;
    const y = (i * 47 + game.worldTime * 150) % canvasHeight;

    if (weather === "snow") {
      ctx.fillStyle = "rgba(255,255,255,.75)";
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (weather === "ash") {
      ctx.fillStyle = "rgba(255,125,65,.45)";
      ctx.fillRect(x, y, 2, 4);
    } else {
      ctx.strokeStyle = "rgba(220,240,255,.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 13);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/* =========================================================
   MAIN GAME LOOP
========================================================= */

function updateGame(dt) {
  if (!state.raceRunning || state.paused || game.finished) return;

  game.worldTime += dt;

  updatePhysics(dt);
  checkObjectCollisions();
  updateParticles(dt);

  if (game.grounded && Math.abs(game.vx) > 200 && Math.random() < .25) {
    const ground = terrainHeight(game.x);
    addParticles(game.x - 30, ground - 4, 1, "#b2a28b", 35);
  }

  updateHUD();

  if (game.distance >= 500 && !game.keys.missionDone) {
    game.keys.missionDone = true;
    game.score += 300;
    game.coins += 30;
    notify("MISSION COMPLETE! +30 COINS");
  }
}

function gameLoop(timestamp) {
  if (!state.raceRunning || state.paused) return;

  let dt = (timestamp - state.lastFrame) / 1000;
  state.lastFrame = timestamp;

  dt = clamp(dt, 0, .035);

  updateGame(dt);
  drawRace();

  if (Math.floor(timestamp / 250) !== game.keys.lastHudTick) {
    game.keys.lastHudTick = Math.floor(timestamp / 250);
    updateHUD();
  }

  if (state.raceRunning && !state.paused) {
    requestAnimationFrame(gameLoop);
  }
}

/* =========================================================
   END RACE AND REWARDS
========================================================= */

function endGame(reason = "RACE COMPLETE") {
  if (game.finished) return;

  game.finished = true;
  state.raceRunning = false;

  const distanceScore = Math.floor(game.distance);
  const reward = Math.floor(game.coins + distanceScore / 80);
  const totalScore = game.score + distanceScore;

  save.coins += reward;
  save.races++;
  save.totalDistance += distanceScore;
  save.bestDistance = Math.max(save.bestDistance, distanceScore);

  unlockProgress();

  saveGame();
  updateMenuStats();

  $("resultTitle").innerHTML = reason === "RACE COMPLETE"
    ? 'RACE <span>COMPLETE</span>'
    : 'RACE <span>OVER</span>';

  $("finalDistance").textContent = distanceScore + "m";
  $("finalCoins").textContent = reward;
  $("finalScore").textContent = totalScore;
  $("finalStunts").textContent = game.flips;

  showScreen("gameOverScreen");
  playTone(520, .3, "triangle", .06);
}

function unlockProgress() {
  Object.entries(WORLDS).forEach(([id, world]) => {
    if (
      save.bestDistance >= world.unlock &&
      !save.unlockedWorlds.includes(id)
    ) {
      save.unlockedWorlds.push(id);
      showToast(world.name + " UNLOCKED!");
    }
  });

  CARS.forEach(car => {
    if (
      car.price > 0 &&
      save.coins >= car.price &&
      car.price <= save.bestDistance * 2 &&
      !save.unlockedCars.includes(car.id)
    ) {
      // Cars still need to be purchased in the garage.
    }
  });

  refreshWorlds();
}

/* =========================================================
   WORLD SELECTION
========================================================= */

function refreshWorlds() {
  document.querySelectorAll(".world-card").forEach(card => {
    const id = card.dataset.world;
    const unlocked = save.unlockedWorlds.includes(id);

    card.classList.toggle("locked", !unlocked);
    card.classList.toggle("selected", state.selectedWorld === id);

    const status = $(id + "Status");
    if (status) {
      status.textContent = unlocked ? "AVAILABLE" : "LOCKED";
    }
  });

  $("selectedWorldName").textContent =
    WORLDS[state.selectedWorld].name + " SELECTED";
}

function selectWorld(id) {
  if (!WORLDS[id]) return;

  if (!save.unlockedWorlds.includes(id)) {
    showToast("WORLD LOCKED — KEEP RACING!");
    return;
  }

  state.selectedWorld = id;
  save.selectedWorld = id;

  refreshWorlds();
  saveGame();
}

/* =========================================================
   MENU STATS AND SETTINGS
========================================================= */

function updateMenuStats() {
  $("menuCoins").textContent = save.coins;
  $("menuGems").textContent = save.gems;
  $("homeBest").textContent = save.bestDistance + "m";
  $("homeRaces").textContent = save.races;
  $("homeMissions").textContent = save.missions.length + "/12";
  $("garageCoins").textContent = save.coins;

  refreshUpgradeUI();
}

function loadSettingsUI() {
  $("soundToggle").checked = save.settings.sound;
  $("musicToggle").checked = save.settings.music;
  $("shakeToggle").checked = save.settings.shake;
  $("qualitySelect").value = save.settings.quality;
  $("volumeSlider").value = save.settings.volume;
}

function readSettingsUI() {
  save.settings.sound = $("soundToggle").checked;
  save.settings.music = $("musicToggle").checked;
  save.settings.shake = $("shakeToggle").checked;
  save.settings.quality = $("qualitySelect").value;
  save.settings.volume = Number($("volumeSlider").value);

  saveGame();
}

/* =========================================================
   INPUT HANDLING
========================================================= */

function setInput(name, value) {
  game.input[name] = value;
}

function bindHoldButton(id, inputName) {
  const button = $(id);
  if (!button) return;

  const down = event => {
    event.preventDefault();
    setInput(inputName, true);
    button.classList.add("pressed");

    if (button.setPointerCapture && event.pointerId !== undefined) {
      try {
        button.setPointerCapture(event.pointerId);
      } catch (_) {}
    }
  };

  const up = event => {
    if (event) event.preventDefault();
    setInput(inputName, false);
    button.classList.remove("pressed");
  };

  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointercancel", up);
  button.addEventListener("lostpointercapture", up);
  button.addEventListener("contextmenu", event => event.preventDefault());
}

function bindControls() {
  bindHoldButton("gasBtn", "gas");
  bindHoldButton("brakeBtn", "brake");
  bindHoldButton("jumpBtn", "jump");
  bindHoldButton("nitroBtn", "nitro");

  window.addEventListener("keydown", event => {
    const keys = [
      "ArrowRight",
      "ArrowLeft",
      "ArrowUp",
      "ArrowDown",
      "Space"
    ];

    if (keys.includes(event.code) || event.code.startsWith("Shift")) {
      event.preventDefault();
    }

    game.keys[event.code] = true;

    if (
      event.code === "Escape" &&
      state.raceRunning &&
      !state.paused
    ) {
      pauseGame();
    }
  });

  window.addEventListener("keyup", event => {
    game.keys[event.code] = false;
  });

  window.addEventListener("blur", () => {
    game.input.gas = false;
    game.input.brake = false;
    game.input.jump = false;
    game.input.nitro = false;

    Object.keys(game.keys).forEach(key => {
      game.keys[key] = false;
    });
  });
}

/* =========================================================
   PAUSE / RESUME
========================================================= */

function pauseGame() {
  if (!state.raceRunning || game.finished) return;

  state.paused = true;
  showScreen("pauseScreen");
}

function resumeGame() {
  if (!state.raceRunning || game.finished) return;

  state.paused = false;
  showScreen("gameScreen");
  state.lastFrame = performance.now();
  requestAnimationFrame(gameLoop);
}

function restartGame() {
  state.raceRunning = false;
  state.paused = false;
  startGame();
}

/* =========================================================
   EVENT BINDINGS
========================================================= */

function bindMenuEvents() {
  $("playBtn").addEventListener("click", () => {
    refreshWorlds();
    showScreen("worlds");
    playTone(400, .08);
  });

  $("garageBtn").addEventListener("click", () => {
    refreshGarage();
    refreshUpgradeUI();
    showScreen("garage");
  });

  $("worldBackBtn").addEventListener("click", () => showScreen("home"));
  $("garageBackBtn").addEventListener("click", () => showScreen("home"));

  $("worldStartBtn").addEventListener("click", startGame);

  $("settingsBtn").addEventListener("click", () => {
    loadSettingsUI();
    showScreen("settingsScreen");
  });

  $("settingsBackBtn").addEventListener("click", () => {
    readSettingsUI();
    showScreen("home");
  });

  $("prevCar").addEventListener("click", () => changeCar(-1));
  $("nextCar").addEventListener("click", () => changeCar(1));
  $("selectCarBtn").addEventListener("click", selectCurrentCar);
  $("repairBtn").addEventListener("click", repairTruck);

  $("engineUpgradeBtn").addEventListener("click", () => upgrade("engine"));
  $("suspensionUpgradeBtn").addEventListener("click", () => upgrade("suspension"));
  $("tiresUpgradeBtn").addEventListener("click", () => upgrade("tires"));
  $("armorUpgradeBtn").addEventListener("click", () => upgrade("armor"));

  $("pauseBtn").addEventListener("click", pauseGame);
  $("resumeBtn").addEventListener("click", resumeGame);
  $("restartBtn").addEventListener("click", restartGame);

  $("exitBtn").addEventListener("click", () => {
    state.raceRunning = false;
    state.paused = false;
    showScreen("home");
    updateMenuStats();
  });

  $("retryBtn").addEventListener("click", startGame);

  $("resultHomeBtn").addEventListener("click", () => {
    showScreen("home");
    updateMenuStats();
  });

  document.querySelectorAll(".world-card").forEach(card => {
    card.addEventListener("click", () => {
      selectWorld(card.dataset.world);
    });
  });

  document.querySelectorAll(".paint-swatch").forEach(swatch => {
    swatch.addEventListener("click", () => {
      selectPaint(swatch.dataset.paint);
    });
  });

  [
    "soundToggle",
    "musicToggle",
    "shakeToggle",
    "qualitySelect",
    "volumeSlider"
  ].forEach(id => {
    $(id).addEventListener("change", readSettingsUI);
  });
}

/* =========================================================
   SHOWCASE ANIMATION
========================================================= */

function showcaseLoop(timestamp) {
  state.showcaseTime = timestamp / 1000;

  if (state.screen === "home") {
    drawShowcase();
  }

  requestAnimationFrame(showcaseLoop);
}

/* =========================================================
   INITIALIZATION
========================================================= */

function initializeGame() {
  canvas = $("gameCanvas");
  ctx = canvas.getContext("2d");

  showcaseCanvas = $("showcaseCanvas");
  showcaseCtx = showcaseCanvas.getContext("2d");

  garageCanvas = $("garageCanvas");
  garageCtx = garageCanvas.getContext("2d");

  bindControls();
  bindMenuEvents();

  state.selectedCarIndex = save.selectedCar;
  state.selectedWorld = save.selectedWorld;

  if (!WORLDS[state.selectedWorld]) {
    state.selectedWorld = "forest";
  }

  if (!CARS[state.selectedCarIndex]) {
    state.selectedCarIndex = 0;
  }

  refreshGarage();
  refreshWorlds();
  refreshUpgradeUI();
  updateMenuStats();
  loadSettingsUI();

  document.querySelectorAll(".paint-swatch").forEach(swatch => {
    swatch.classList.toggle(
      "active",
      swatch.dataset.paint === save.selectedPaint
    );
  });

  resizeGameCanvas();
  drawShowcase();
  drawGarage();

  requestAnimationFrame(showcaseLoop);

  console.log("MAYHEM UNLEASHED initialized.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeGame);
} else {
  initializeGame();
}
