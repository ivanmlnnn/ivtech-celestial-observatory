import test from "node:test";
import assert from "node:assert/strict";
import { integrateNBody, nBodyDiagnostics } from "../src/science/nbody.js";

const circularBinary = () => [
  { id: "A", mu: 0.5, position: { x: -0.5, y: 0, z: 0 }, velocity: { x: 0, y: -0.5, z: 0 } },
  { id: "B", mu: 0.5, position: { x: 0.5, y: 0, z: 0 }, velocity: { x: 0, y: 0.5, z: 0 } }
];

test("Newtonian two-body circular state has expected initial energy", () => {
  const d = nBodyDiagnostics(circularBinary());
  assert.ok(Math.abs(d.kinetic - 0.125) < 1e-14);
  assert.ok(Math.abs(d.potential + 0.25) < 1e-14);
  assert.ok(Math.abs(d.totalEnergy + 0.125) < 1e-14);
});

test("velocity-Verlet approximately conserves energy and momentum", () => {
  const result = integrateNBody(circularBinary(), { dt: 0.001, steps: 1000 });
  assert.ok(Math.abs(result.diagnostics.relativeEnergyChange) < 1e-8);
  assert.ok(Math.abs(result.diagnostics.final.momentum.x) < 1e-14);
  assert.ok(Math.abs(result.diagnostics.final.momentum.y) < 1e-14);
  assert.equal(result.relativisticCorrections, false);
});

test("integration does not mutate caller state", () => {
  const input = circularBinary();
  const before = structuredClone(input);
  integrateNBody(input, { dt: 0.001, steps: 10 });
  assert.deepEqual(input, before);
});

test("rejects invalid steps and singular point-mass collision", () => {
  assert.throws(() => integrateNBody(circularBinary(), { dt: 1, steps: 0 }), /steps/);
  const collision = circularBinary();
  collision[1].position = { ...collision[0].position };
  assert.throws(() => nBodyDiagnostics(collision), /collision/);
});
