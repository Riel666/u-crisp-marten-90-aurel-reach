// config.js — every tuning number for Aurel Reach lives here, in one place.
// Canvas 1280x800. The star system is a 2400x1600 world; the camera follows
// the survey skiff. One mission lasts 12 sols; each sol is 50 real seconds.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const WORLD_W = 2400;
export const WORLD_H = 1600;
export const WORLD_SEED = 7;

// Mission.
export const SOL_SECONDS = 50;
export const MISSION_SOLS = 12;
export const START_FUEL = 100;
export const START_CREDITS = 40;
export const GOAL_CREDITS = 260;

// Ship.
export const SHIP_THRUST = 150; // px per s^2
export const SHIP_MAX_SPEED = 280; // px per s
export const SHIP_TURN = 3.4; // radians per s
export const SHIP_DRAG = 0.1; // velocity retained per s factor
export const THRUST_FUEL_PER_S = 1.7;
export const BRAKE_DAMP = 2.2;

// Scanning and docking.
export const SCAN_RANGE = 170; // px from a planet's edge
export const SCAN_TIME = 1.2; // seconds the scan pulse runs
export const SCAN_FUEL_COST = 2;
export const DOCK_RANGE = 120; // px from the station
export const DATA_PER_PLANET = 25;
export const CREDITS_PER_DATA = 2;

// The six worlds of the Aurel Reach, in orbit order. Each carries one
// discovery the survey log records when the skiff scans it.
export const PLANETS = [
  { id: 'vireo', name: 'Vireo', kind: 'Basalt world', color: '#c98a4b', glow: '#e8b06a', orbitR: 280, size: 26, angle: 0.6, speed: 0.021, discovery: 'Basalt canyons cut by an old riverbed', survey: 'Canyon strata hold water ice 40 m down.' },
  { id: 'tamsin', name: 'Tamsin', kind: 'Ocean world', color: '#3f7fd0', glow: '#7fb4e8', orbitR: 420, size: 34, angle: 2.4, speed: 0.016, discovery: 'Abyssal vents bloom with pale life', survey: 'Vent fields vent heat; microbial mats ring each one.' },
  { id: 'kestrel', name: 'Kestrel', kind: 'Ringed giant', color: '#d8a24a', glow: '#f0c078', orbitR: 620, size: 58, angle: 4.2, speed: 0.011, discovery: 'Storm bands hide a calm eye 900 km wide', survey: 'The eye is the calmest weather in the Reach.' },
  { id: 'mire', name: 'Mire', kind: 'Ice world', color: '#bcd6e8', glow: '#e8f4fa', orbitR: 800, size: 30, angle: 5.5, speed: 0.009, discovery: 'Methane lakes mirror the stars', survey: 'Lake ice is clear enough to see the bed.' },
  { id: 'bramble', name: 'Bramble', kind: 'Jungle world', color: '#5da24a', glow: '#8cc878', orbitR: 980, size: 36, angle: 1.2, speed: 0.007, discovery: 'Spore forests sing at dusk', survey: 'Spores drift in glowing columns after sunset.' },
  { id: 'hollow', name: 'Hollow', kind: 'Ruined world', color: '#9a9a92', glow: '#c8c8bc', orbitR: 1150, size: 28, angle: 3.3, speed: 0.005, discovery: 'Ancient ruins: a landing ring, long dead', survey: 'The ring predates every chart of the Reach.' },
];

export const STATION = { name: 'Lantern Gate', orbitR: 180, angle: 3.9, speed: 0.03, size: 22 };
export const STAR = { name: 'Aurel', x: WORLD_W / 2, y: WORLD_H / 2, radius: 64 };
export const BELT = { inner: 700, outer: 770, rocks: 90 };
export const ANOMALIES = [
  { id: 'derelict', name: 'Derelict freighter', x: 0, y: 0, near: 'kestrel', dx: 150, dy: -110, discovery: 'Derelict freighter: log buoy still warm', survey: 'Its buoy names a route nobody charted.' },
  { id: 'comet', name: 'Comet Asha', x: 0, y: 0, near: 'mire', dx: -170, dy: 90, discovery: 'Comet Asha: a tail of blue ice', survey: 'Asha returns once every 41 years.' },
];
