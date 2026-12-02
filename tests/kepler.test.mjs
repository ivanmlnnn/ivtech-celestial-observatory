import test from "node:test";
import assert from "node:assert/strict";
import { solveKepler, keplerianPosition, wrapRadians } from "../src/science/kepler.js";

test("wrapRadians normalizes negative and large angles", () => {
  assert.ok(Math.abs(wrapRadians(-Math.PI) - Math.PI) < 1e-14);
  assert.ok(wrapRadians(9 * Math.PI) >= 0 && wrapRadians(9 * Math.PI) < 2 * Math.PI);
});

test("circular orbit has E = M and zero residual within floating-point tolerance", () => {
  const r = solveKepler(2.3, 0);
  assert.ok(Math.abs(r.eccentricAnomaly - 2.3) < 1e-14);
  assert.ok(Math.abs(r.residual) < 1e-14);
});

test("Kepler solver satisfies equation for representative eccentricities", () => {
  for (const e of [0.0167, 0.2, 0.7, 0.95, 0.999]) {
    for (const M of [0, 0.01, 1, Math.PI, 5.9]) {
      const { eccentricAnomaly: E, residual } = solveKepler(M, e);
      assert.ok(Math.abs(E - e * Math.sin(E) - wrapRadians(M)) < 5e-13);
      assert.ok(Math.abs(residual) < 5e-13);
    }
  }
});

test("position at periapsis has radius a(1-e)", () => {
  const elements = {
    a: 2, e: 0.2, i: 0, longitudeOfAscendingNode: 0,
    argumentOfPeriapsis: 0, meanAnomalyAtEpoch: 0, meanMotion: 0.01,
    epochJD: 2451545, validFromJD: 2450000, validToJD: 2460000
  };
  const result = keplerianPosition(elements, 2451545);
  assert.ok(Math.abs(result.distance - 1.6) < 1e-12);
  assert.equal(result.timeScale, "TDB");
});

test("rejects epochs outside declared validity interval", () => {
  const elements = {
    a: 1, e: 0.1, i: 0, longitudeOfAscendingNode: 0,
    argumentOfPeriapsis: 0, meanAnomalyAtEpoch: 0, meanMotion: 0.01,
    epochJD: 2451545, validFromJD: 2451500, validToJD: 2451600
  };
  assert.throws(() => keplerianPosition(elements, 2451700), /validity interval/);
});
