/**
 * IVTECH 3D scene-state adapter.
 *
 * Converts externally computed heliocentric Cartesian states into render-ready
 * scene coordinates and computes IAU-style body orientation at JD TDB.
 *
 * IMPORTANT:
 * - Positions must come from a real ephemeris/provider (e.g. JPL Horizons/DE
 *   or a separately validated integrator). This module does not invent states.
 * - Input positions and velocities must share one inertial frame and units.
 * - The built-in orientation coefficients are compact IAU/WGCCRE-style
 *   principal rotation models for visualization, not full libration/nutation
 *   or physical surface simulations.
 * - The Sun uses an equatorial reference rotation; solar differential rotation
 *   means there is no single rigid-body spin rate for all latitudes.
 */

const DEG = Math.PI / 180;
const AU_KM = 149597870.7;
const OBLIQUITY_J2000 = 23.439291111 * DEG;
const DAY_MS = 86400000;
const J2000 = 2451545.0;

export const BODY_ROTATION_MODELS = Object.freeze({
  Sun:     { poleRa: 286.13, poleDec: 63.87, w0: 84.176, wRate: 14.1844, periodDays: 25.38, note: "equatorial reference; differential rotation" },
  Mercury: { poleRa: 281.0103, poleDec: 61.4155, w0: 329.5988, wRate: 6.1385108, periodDays: 58.646 },
  Venus:   { poleRa: 272.76, poleDec: 67.16, w0: 160.20, wRate: -1.4813688, periodDays: -243.025 },
  Earth:   { poleRa: 0.0, poleDec: 90.0, w0: 190.147, wRate: 360.9856235, periodDays: 0.99726968 },
  Mars:    { poleRa: 317.269202, poleDec: 54.432516, w0: 176.049863, wRate: 350.89198226, periodDays: 1.02595675 },
  Jupiter: { poleRa: 268.056595, poleDec: 64.495303, w0: 284.95, wRate: 870.536, periodDays: 0.41354 },
  Saturn:  { poleRa: 40.589, poleDec: 83.537, w0: 38.90, wRate: 810.7939024, periodDays: 0.44401 },
  Uranus:  { poleRa: 257.311, poleDec: -15.175, w0: 203.81, wRate: -501.1600928, periodDays: -0.71833 },
  Neptune: { poleRa: 299.36, poleDec: 43.46, w0: 253.18, wRate: 541.1397757, periodDays: 0.67125 }
});

function finite(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
}
function vec3(v, name) {
  if (!v || typeof v !== "object") throw new TypeError(`${name} is required`);
  finite(v.x, `${name}.x`); finite(v.y, `${name}.y`); finite(v.z, `${name}.z`);
  return { x: v.x, y: v.y, z: v.z };
}
function cross(a, b) {
  return { x: a.y*b.z-a.z*b.y, y: a.z*b.x-a.x*b.z, z: a.x*b.y-a.y*b.x };
}
function normalize(v) {
  const n = Math.hypot(v.x,v.y,v.z);
  if (!(n > 0)) throw new RangeError("cannot normalize zero vector");
  return { x:v.x/n, y:v.y/n, z:v.z/n };
}
function rotateEquatorialToEcliptic(v) {
  const c = Math.cos(OBLIQUITY_J2000), s = Math.sin(OBLIQUITY_J2000);
  return { x:v.x, y:c*v.y+s*v.z, z:-s*v.y+c*v.z };
}
function wrapDegrees(value) { return ((value % 360) + 360) % 360; }

/** Return orthonormal body axes in the same ecliptic J2000 scene frame. */
export function bodyOrientationAtTdb(bodyName, jdTDB) {
  finite(jdTDB, "jdTDB");
  const model = BODY_ROTATION_MODELS[bodyName];
  if (!model) throw new RangeError(`no built-in rotation model for ${bodyName}`);
  const d = jdTDB - J2000;
  const alpha = model.poleRa * DEG;
  const delta = model.poleDec * DEG;
  const poleEq = {
    x: Math.cos(delta) * Math.cos(alpha),
    y: Math.cos(delta) * Math.sin(alpha),
    z: Math.sin(delta)
  };
  const pole = normalize(rotateEquatorialToEcliptic(poleEq));

  // The IAU prime-meridian reference direction is the projection of the
  // equatorial reference at RA=0 onto the body's equator.
  const refEq = { x: -Math.sin(alpha), y: Math.cos(alpha), z: 0 };
  const ref = normalize(rotateEquatorialToEcliptic(refEq));
  const yRef = normalize(cross(pole, ref));
  const W = wrapDegrees(model.w0 + model.wRate * d) * DEG;
  const prime = normalize({
    x: ref.x*Math.cos(W) + yRef.x*Math.sin(W),
    y: ref.y*Math.cos(W) + yRef.y*Math.sin(W),
    z: ref.z*Math.cos(W) + yRef.z*Math.sin(W)
  });
  const east = normalize(cross(pole, prime));
  return {
    body: bodyName,
    timeScale: "TDB",
    jdTDB,
    primeMeridianDegrees: wrapDegrees(model.w0 + model.wRate*d),
    poleEclipticJ2000: pole,
    primeMeridianAxisEclipticJ2000: prime,
    eastAxisEclipticJ2000: east,
    model: "iau-principal-rotation-approximation",
    caveat: model.note ?? "omits libration, nutation, and short-period orientation terms"
  };
}

/**
 * Build a render frame from supplied physical states.
 * states: [{id, position:{x,y,z}, velocity:{x,y,z}, positionUnit:"AU"}]
 * The input coordinate frame must be heliocentric ecliptic J2000.
 */
export function buildSceneFrame({ jdTDB, states, auToScene = 1 }) {
  finite(jdTDB, "jdTDB");
  finite(auToScene, "auToScene");
  if (auToScene <= 0) throw new RangeError("auToScene must be > 0");
  if (!Array.isArray(states) || states.length === 0) throw new RangeError("states must be a non-empty array");
  const seen = new Set();
  const bodies = states.map((state) => {
    if (!state || typeof state.id !== "string" || !state.id || seen.has(state.id)) {
      throw new TypeError("each state needs a unique non-empty id");
    }
    seen.add(state.id);
    const position = vec3(state.position, `${state.id}.position`);
    const velocity = vec3(state.velocity, `${state.id}.velocity`);
    if (state.positionUnit !== "AU") throw new RangeError(`${state.id}: positionUnit must explicitly be AU`);
    return {
      id: state.id,
      positionScene: { x:position.x*auToScene, y:position.y*auToScene, z:position.z*auToScene },
      positionAU: position,
      velocityAUPerDay: velocity,
      distanceAU: Math.hypot(position.x,position.y,position.z),
      speedAUPerDay: Math.hypot(velocity.x,velocity.y,velocity.z),
      radialVelocityAUPerDay: (position.x*velocity.x+position.y*velocity.y+position.z*velocity.z) /
        Math.max(Math.hypot(position.x,position.y,position.z), Number.MIN_VALUE)
    };
  });
  const sun = bodies.find(b => b.id === "Sun");
  if (!sun) throw new RangeError("states must include the Sun; scene origin is heliocentric");
  const rotations = {};
  for (const body of bodies) {
    if (BODY_ROTATION_MODELS[body.id]) rotations[body.id] = bodyOrientationAtTdb(body.id, jdTDB);
  }
  return {
    jdTDB,
    timeScale: "TDB",
    frame: "heliocentric-ecliptic-J2000",
    origin: "Sun",
    bodies,
    rotations,
    sceneScale: { auToScene, note: "visual scale only; does not change physical state" },
    provenance: "caller-supplied ephemeris or validated numerical integration",
    physicalSizes: "not encoded; renderer must use separately declared radii and an explicit visual exaggeration factor"
  };
}
