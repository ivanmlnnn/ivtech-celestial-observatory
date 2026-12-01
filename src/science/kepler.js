/**
 * IVTECH Celestial Observatory — low-precision Keplerian core.
 *
 * This module solves a two-body elliptic orbit from osculating elements.
 * It is NOT a substitute for JPL DE440/DE441 and must not be used outside
 * the validity interval of the supplied elements without validation.
 *
 * Units: radians, AU (or any consistent distance unit), and days.
 */

export const TAU = 2 * Math.PI;

export function wrapRadians(angle) {
  if (!Number.isFinite(angle)) throw new TypeError("angle must be finite");
  return ((angle % TAU) + TAU) % TAU;
}

function finiteNumber(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
}

function validateElements(elements) {
  const required = ["a", "e", "i", "longitudeOfAscendingNode",
    "argumentOfPeriapsis", "meanAnomalyAtEpoch", "meanMotion"];
  for (const key of required) finiteNumber(elements[key], key);
  if (elements.a <= 0) throw new RangeError("semi-major axis a must be > 0");
  if (elements.e < 0 || elements.e >= 1) {
    throw new RangeError("elliptic eccentricity e must satisfy 0 <= e < 1");
  }
  if (elements.validFromJD != null && !Number.isFinite(elements.validFromJD)) {
    throw new TypeError("validFromJD must be finite when supplied");
  }
  if (elements.validToJD != null && !Number.isFinite(elements.validToJD)) {
    throw new TypeError("validToJD must be finite when supplied");
  }
  if (elements.validFromJD != null && elements.validToJD != null &&
      elements.validFromJD > elements.validToJD) {
    throw new RangeError("validFromJD must not exceed validToJD");
  }
}

/**
 * Solve E - e sin(E) = M with safeguarded Newton iteration.
 * Returns eccentric anomaly in radians and a residual in radians.
 */
export function solveKepler(meanAnomaly, eccentricity, options = {}) {
  finiteNumber(meanAnomaly, "meanAnomaly");
  finiteNumber(eccentricity, "eccentricity");
  if (eccentricity < 0 || eccentricity >= 1) {
    throw new RangeError("eccentricity must satisfy 0 <= e < 1");
  }
  const tolerance = options.tolerance ?? 1e-13;
  const maxIterations = options.maxIterations ?? 64;
  if (!(tolerance > 0) || !Number.isFinite(tolerance)) {
    throw new RangeError("tolerance must be a positive finite number");
  }
  if (!Number.isInteger(maxIterations) || maxIterations < 1) {
    throw new RangeError("maxIterations must be a positive integer");
  }

  const M = wrapRadians(meanAnomaly);
  if (eccentricity === 0) return { eccentricAnomaly: M, iterations: 0, residual: 0 };

  let E = eccentricity < 0.8 ? M : Math.PI;
  let converged = false;
  let iterations = 0;

  for (; iterations < maxIterations; iterations++) {
    const f = E - eccentricity * Math.sin(E) - M;
    const fp = 1 - eccentricity * Math.cos(E);
    const step = f / fp;
    const candidate = E - step;

    // Newton is normally well behaved for elliptic e, but safeguard its step.
    if (!Number.isFinite(candidate) || candidate < 0 || candidate > TAU) break;
    E = candidate;
    if (Math.abs(step) <= tolerance) {
      converged = true;
      iterations++;
      break;
    }
  }

  // Monotonicity of E - e sin(E) for 0 <= e < 1 guarantees bisection.
  if (!converged) {
    let lo = 0;
    let hi = TAU;
    for (let j = 0; j < maxIterations * 4; j++) {
      E = (lo + hi) / 2;
      const f = E - eccentricity * Math.sin(E) - M;
      if (Math.abs(f) <= tolerance || hi - lo <= tolerance) {
        converged = true;
        iterations += j + 1;
        break;
      }
      if (f > 0) hi = E;
      else lo = E;
    }
  }

  const residual = E - eccentricity * Math.sin(E) - M;
  if (!converged || Math.abs(residual) > tolerance * 4) {
    throw new Error(`Kepler solver did not converge; residual=${residual}`);
  }
  return { eccentricAnomaly: E, iterations, residual };
}

/**
 * Return heliocentric position in an inertial Cartesian frame.
 * Elements: a, e, i, longitudeOfAscendingNode (Ω), argumentOfPeriapsis (ω),
 * meanAnomalyAtEpoch (M0), meanMotion (rad/day), epochJD.
 *
 * Time input is explicitly JD_TDB. Element epoch must use the same scale.
 */
export function keplerianPosition(elements, jdTDB) {
  validateElements(elements);
  finiteNumber(jdTDB, "jdTDB");
  if (!Number.isFinite(elements.epochJD)) {
    throw new TypeError("epochJD is required and must be a Julian Date in TDB");
  }
  if (elements.validFromJD != null && jdTDB < elements.validFromJD) {
    throw new RangeError("epoch is before the element validity interval");
  }
  if (elements.validToJD != null && jdTDB > elements.validToJD) {
    throw new RangeError("epoch is after the element validity interval");
  }

  const M = wrapRadians(elements.meanAnomalyAtEpoch +
    elements.meanMotion * (jdTDB - elements.epochJD));
  const solved = solveKepler(M, elements.e);
  const E = solved.eccentricAnomaly;
  const a = elements.a;
  const e = elements.e;
  const xOrb = a * (Math.cos(E) - e);
  const yOrb = a * Math.sqrt(1 - e * e) * Math.sin(E);

  const O = elements.longitudeOfAscendingNode;
  const w = elements.argumentOfPeriapsis;
  const inc = elements.i;
  const cO = Math.cos(O), sO = Math.sin(O);
  const cw = Math.cos(w), sw = Math.sin(w);
  const ci = Math.cos(inc), si = Math.sin(inc);

  // Rz(Ω) Rx(i) Rz(ω) applied to the orbital-plane vector.
  const x = (cO * cw - sO * sw * ci) * xOrb +
            (-cO * sw - sO * cw * ci) * yOrb;
  const y = (sO * cw + cO * sw * ci) * xOrb +
            (-sO * sw + cO * cw * ci) * yOrb;
  const z = (sw * si) * xOrb + (cw * si) * yOrb;

  return {
    frame: "heliocentric-ecliptic-of-date-elements",
    timeScale: "TDB",
    jdTDB,
    position: { x, y, z },
    distance: Math.hypot(x, y, z),
    meanAnomaly: M,
    eccentricAnomaly: E,
    keplerResidual: solved.residual,
    solverIterations: solved.iterations,
    model: "two-body-elliptic-kepler-low-precision"
  };
}
