/**
 * IVTECH N-body Newtonian dynamics foundation.
 *
 * This is a transparent research-grade numerical integrator, NOT a JPL DE440
 * replacement. It uses point masses and velocity-Verlet in a single inertial
 * Cartesian frame. It omits post-Newtonian terms, extended-body effects,
 * tides, asteroids, and fitted initial conditions.
 *
 * Units must be self-consistent. A convenient choice is AU, day, and
 * gravitational parameters mu = G*m in AU^3/day^2.
 */

const AXES = ["x", "y", "z"];

function finite(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
}

function vector(value, name) {
  if (!value || typeof value !== "object") throw new TypeError(`${name} is required`);
  const out = {};
  for (const axis of AXES) {
    finite(value[axis], `${name}.${axis}`);
    out[axis] = value[axis];
  }
  return out;
}

function validateBodies(bodies) {
  if (!Array.isArray(bodies) || bodies.length < 2) {
    throw new RangeError("at least two bodies are required");
  }
  const ids = new Set();
  return bodies.map((body, index) => {
    if (!body || typeof body !== "object") throw new TypeError(`body[${index}] is required`);
    if (typeof body.id !== "string" || body.id.length === 0 || ids.has(body.id)) {
      throw new TypeError(`body[${index}].id must be a unique non-empty string`);
    }
    ids.add(body.id);
    finite(body.mu, `body[${index}].mu`);
    if (body.mu <= 0) throw new RangeError(`body[${index}].mu must be > 0`);
    return {
      id: body.id,
      mu: body.mu,
      position: vector(body.position, `body[${index}].position`),
      velocity: vector(body.velocity, `body[${index}].velocity`)
    };
  });
}

function accelerations(bodies) {
  return bodies.map((body, i) => {
    const a = { x: 0, y: 0, z: 0 };
    for (let j = 0; j < bodies.length; j++) {
      if (i === j) continue;
      const other = bodies[j];
      const dx = other.position.x - body.position.x;
      const dy = other.position.y - body.position.y;
      const dz = other.position.z - body.position.z;
      const r2 = dx * dx + dy * dy + dz * dz;
      if (!(r2 > 0)) throw new RangeError(`point-mass collision or duplicate position: ${body.id}/${other.id}`);
      const invR3 = 1 / (r2 * Math.sqrt(r2));
      a.x += other.mu * dx * invR3;
      a.y += other.mu * dy * invR3;
      a.z += other.mu * dz * invR3;
    }
    return a;
  });
}

function cross(a, b) {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  };
}

/** Return Newtonian conserved quantities in the supplied consistent units. */
export function nBodyDiagnostics(inputBodies) {
  const bodies = validateBodies(inputBodies);
  let kinetic = 0;
  let potential = 0;
  const momentum = { x: 0, y: 0, z: 0 };
  const angularMomentum = { x: 0, y: 0, z: 0 };

  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    const v2 = b.velocity.x ** 2 + b.velocity.y ** 2 + b.velocity.z ** 2;
    kinetic += 0.5 * b.mu * v2;
    momentum.x += b.mu * b.velocity.x;
    momentum.y += b.mu * b.velocity.y;
    momentum.z += b.mu * b.velocity.z;
    const h = cross(b.position, b.velocity);
    angularMomentum.x += b.mu * h.x;
    angularMomentum.y += b.mu * h.y;
    angularMomentum.z += b.mu * h.z;

    for (let j = i + 1; j < bodies.length; j++) {
      const c = bodies[j];
      const r = Math.hypot(
        c.position.x - b.position.x,
        c.position.y - b.position.y,
        c.position.z - b.position.z
      );
      if (!(r > 0)) throw new RangeError(`point-mass collision or duplicate position: ${b.id}/${c.id}`);
      potential -= b.mu * c.mu / r;
    }
  }

  return {
    kinetic,
    potential,
    totalEnergy: kinetic + potential,
    momentum,
    angularMomentum
  };
}

/**
 * Integrate a Newtonian point-mass system with velocity-Verlet.
 * Positive or negative dt is supported. The caller chooses step size and
 * must perform convergence studies; no adaptive error control is implied.
 */
export function integrateNBody(inputBodies, { dt, steps }) {
  finite(dt, "dt");
  if (dt === 0) throw new RangeError("dt must be non-zero");
  if (!Number.isInteger(steps) || steps < 1) {
    throw new RangeError("steps must be a positive integer");
  }

  let bodies = validateBodies(inputBodies);
  const initialDiagnostics = nBodyDiagnostics(bodies);

  for (let step = 0; step < steps; step++) {
    const a0 = accelerations(bodies);
    const half = bodies.map((b, i) => ({
      ...b,
      position: {
        x: b.position.x + b.velocity.x * dt + 0.5 * a0[i].x * dt * dt,
        y: b.position.y + b.velocity.y * dt + 0.5 * a0[i].y * dt * dt,
        z: b.position.z + b.velocity.z * dt + 0.5 * a0[i].z * dt * dt
      }
    }));
    const a1 = accelerations(half);
    bodies = half.map((b, i) => ({
      ...b,
      velocity: {
        x: b.velocity.x + 0.5 * (a0[i].x + a1[i].x) * dt,
        y: b.velocity.y + 0.5 * (a0[i].y + a1[i].y) * dt,
        z: b.velocity.z + 0.5 * (a0[i].z + a1[i].z) * dt
      }
    }));
  }

  const finalDiagnostics = nBodyDiagnostics(bodies);
  return {
    model: "newtonian-point-mass-n-body-velocity-verlet",
    relativisticCorrections: false,
    dt,
    steps,
    elapsed: dt * steps,
    bodies,
    diagnostics: {
      initial: initialDiagnostics,
      final: finalDiagnostics,
      relativeEnergyChange: (finalDiagnostics.totalEnergy - initialDiagnostics.totalEnergy) /
        Math.max(Math.abs(initialDiagnostics.totalEnergy), Number.MIN_VALUE)
    }
  };
}
