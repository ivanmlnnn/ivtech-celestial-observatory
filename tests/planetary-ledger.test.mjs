import test from "node:test";
import assert from "node:assert/strict";
import { buildPlanetaryLedger } from "../src/science/planetary-ledger.js";

const snapshots = () => [
  {
    epochJD: 2451545,
    timeScale: "TDB",
    bodies: [
      { id: "Sun", position: { x: 0, y: 0, z: 0 }, velocity: { x: 0, y: 0, z: 0 } },
      { id: "Saturn", position: { x: 10, y: 0, z: 0 }, velocity: { x: 0, y: 0.01, z: 0 } }
    ]
  },
  {
    epochJD: 2451546,
    timeScale: "TDB",
    bodies: [
      { id: "Sun", position: { x: 0.001, y: 0, z: 0 }, velocity: { x: 0, y: 0, z: 0 } },
      { id: "Saturn", position: { x: 9.999, y: 0.01, z: 0 }, velocity: { x: 0, y: 0.01, z: 0 } }
    ]
  }
];

test("ledger computes origin-relative distance, speed and daily angular change", () => {
  const [first, second] = buildPlanetaryLedger(snapshots());
  assert.equal(first.bodies[0].id, "Saturn");
  assert.ok(Math.abs(first.bodies[0].distanceFromOrigin - 10) < 1e-14);
  assert.equal(first.bodies[0].longitudeChangeSincePreviousSampleDeg, null);
  assert.ok(second.bodies[0].longitudeChangeSincePreviousSampleDeg > 0);
  assert.ok(second.bodies[0].distanceChangeSincePreviousSample < 0);
  assert.equal(second.timeScale, "TDB");
});

test("ledger requires explicit TDB and strictly increasing epochs", () => {
  const badScale = snapshots();
  badScale[0].timeScale = "UTC";
  assert.throws(() => buildPlanetaryLedger(badScale), /TDB/);

  const reversed = snapshots();
  reversed[1].epochJD = reversed[0].epochJD;
  assert.throws(() => buildPlanetaryLedger(reversed), /strictly increasing/);
});

test("ledger rejects missing origin and inconsistent body sets", () => {
  const missingOrigin = snapshots();
  missingOrigin[0].bodies = [
    { id: "Mercury", position: { x: 0.4, y: 0, z: 0 }, velocity: { x: 0, y: 0.03, z: 0 } },
    { id: "Venus", position: { x: 0.7, y: 0, z: 0 }, velocity: { x: 0, y: 0.02, z: 0 } }
  ];
  assert.throws(() => buildPlanetaryLedger(missingOrigin), /origin body not found/);

  const changedSet = snapshots();
  changedSet[1].bodies.push({
    id: "Mars",
    position: { x: 1, y: 0, z: 0 },
    velocity: { x: 0, y: 0.02, z: 0 }
  });
  assert.throws(() => buildPlanetaryLedger(changedSet), /same body IDs/);
});
