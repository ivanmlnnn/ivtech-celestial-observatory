/**
 * Date-indexed planetary state ledger derived from caller-supplied N-body
 * snapshots. Positions/velocities must share one inertial frame and units.
 * The origin body (normally the Sun) is subtracted before computing metrics.
 * This module does not provide ephemeris initial conditions or claim DE440
 * accuracy; it measures supplied states.
 */

const AXES = ["x", "y", "z"];

function finite(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
}

function vec(value, name) {
  if (!value || typeof value !== "object") throw new TypeError(`${name} is required`);
  const out = {};
  for (const axis of AXES) {
    finite(value[axis], `${name}.${axis}`);
    out[axis] = value[axis];
  }
  return out;
}

function wrapDegrees(angle) {
  return ((angle % 360) + 360) % 360;
}

function signedAngleDifference(current, previous) {
  return ((current - previous + 540) % 360) - 180;
}

function validateSnapshot(snapshot, index) {
  if (!snapshot || typeof snapshot !== "object") throw new TypeError(`samples[${index}] is required`);
  finite(snapshot.epochJD, `samples[${index}].epochJD`);
  if (snapshot.timeScale !== "TDB") {
    throw new RangeError("all snapshot epochs must explicitly use TDB");
  }
  if (!Array.isArray(snapshot.bodies) || snapshot.bodies.length < 2) {
    throw new RangeError(`samples[${index}].bodies must contain at least two bodies`);
  }
  const ids = new Set();
  const bodies = snapshot.bodies.map((body, bodyIndex) => {
    if (!body || typeof body.id !== "string" || !body.id || ids.has(body.id)) {
      throw new TypeError(`samples[${index}].bodies[${bodyIndex}].id must be unique`);
    }
    ids.add(body.id);
    return {
      id: body.id,
      position: vec(body.position, `samples[${index}].bodies[${bodyIndex}].position`),
      velocity: vec(body.velocity, `samples[${index}].bodies[${bodyIndex}].velocity`)
    };
  });
  return { epochJD: snapshot.epochJD, timeScale: snapshot.timeScale, bodies };
}

/**
 * Convert chronological TDB snapshots into a per-body ledger relative to
 * originBodyId. The x-y plane is the input frame's reference plane; it is
 * ecliptic only when the caller supplies ecliptic-frame states.
 */
export function buildPlanetaryLedger(inputSamples, { originBodyId = "Sun" } = {}) {
  if (!Array.isArray(inputSamples) || inputSamples.length < 1) {
    throw new RangeError("at least one snapshot is required");
  }
  if (typeof originBodyId !== "string" || !originBodyId) {
    throw new TypeError("originBodyId must be a non-empty string");
  }

  const samples = inputSamples.map(validateSnapshot);
  const expectedIds = samples[0].bodies.map((body) => body.id).sort();
  let previousEpoch = -Infinity;
  const previousLongitudes = new Map();
  const previousDistances = new Map();

  return samples.map((sample, sampleIndex) => {
    if (!(sample.epochJD > previousEpoch)) {
      throw new RangeError("snapshot epochs must be strictly increasing");
    }
    previousEpoch = sample.epochJD;

    const ids = sample.bodies.map((body) => body.id).sort();
    if (ids.length !== expectedIds.length || ids.some((id, i) => id !== expectedIds[i])) {
      throw new RangeError("every snapshot must contain the same body IDs");
    }
    const origin = sample.bodies.find((body) => body.id === originBodyId);
    if (!origin) throw new RangeError(`origin body not found: ${originBodyId}`);

    const bodies = sample.bodies.filter((body) => body.id !== originBodyId).map((body) => {
      const x = body.position.x - origin.position.x;
      const y = body.position.y - origin.position.y;
      const z = body.position.z - origin.position.z;
      const vx = body.velocity.x - origin.velocity.x;
      const vy = body.velocity.y - origin.velocity.y;
      const vz = body.velocity.z - origin.velocity.z;
      const distance = Math.hypot(x, y, z);
      if (!(distance > 0)) throw new RangeError(`${body.id} coincides with origin body`);

      const speed = Math.hypot(vx, vy, vz);
      const longitudeInInputXYPlaneDeg = wrapDegrees(Math.atan2(y, x) * 180 / Math.PI);
      const latitudeInInputFrameDeg = Math.asin(z / distance) * 180 / Math.PI;
      const radialVelocity = (x * vx + y * vy + z * vz) / distance;
      const previousLongitude = previousLongitudes.get(body.id);
      const previousDistance = previousDistances.get(body.id);

      previousLongitudes.set(body.id, longitudeInInputXYPlaneDeg);
      previousDistances.set(body.id, distance);

      return {
        id: body.id,
        distanceFromOrigin: distance,
        speedRelativeToOrigin: speed,
        radialVelocityRelativeToOrigin: radialVelocity,
        longitudeInInputXYPlaneDeg,
        latitudeInInputFrameDeg,
        longitudeChangeSincePreviousSampleDeg: previousLongitude === undefined
          ? null
          : signedAngleDifference(longitudeInInputXYPlaneDeg, previousLongitude),
        distanceChangeSincePreviousSample: previousDistance === undefined
          ? null
          : distance - previousDistance
      };
    });

    return {
      epochJD: sample.epochJD,
      timeScale: "TDB",
      originBodyId,
      bodies
    };
  });
}
