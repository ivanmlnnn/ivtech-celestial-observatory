import test from "node:test";
import assert from "node:assert/strict";
import { bodyOrientationAtTdb, buildSceneFrame } from "../src/science/scene-state.js";

test("scene frame preserves physical state while applying display-only scale", () => {
  const frame = buildSceneFrame({
    jdTDB: 2451545,
    auToScene: 10,
    states: [
      { id: "Sun", position: {x:0,y:0,z:0}, velocity: {x:0,y:0,z:0}, positionUnit:"AU" },
      { id: "Earth", position: {x:1,y:0,z:0}, velocity: {x:0,y:0.0172,z:0}, positionUnit:"AU" }
    ]
  });
  assert.equal(frame.origin, "Sun");
  assert.equal(frame.bodies[1].positionScene.x, 10);
  assert.equal(frame.bodies[1].distanceAU, 1);
  assert.equal(frame.timeScale, "TDB");
});

test("scene frame rejects ambiguous units and missing Sun", () => {
  assert.throws(() => buildSceneFrame({ jdTDB:2451545, states:[
    {id:"Earth",position:{x:1,y:0,z:0},velocity:{x:0,y:1,z:0},positionUnit:"km"}
  ]}), /Sun|positionUnit/);
});

test("body axes are unit and orthogonal for known IAU rotation models", () => {
  const o = bodyOrientationAtTdb("Earth", 2451545);
  const p = o.poleEclipticJ2000, x = o.primeMeridianAxisEclipticJ2000, y = o.eastAxisEclipticJ2000;
  const dot = (a,b) => a.x*b.x+a.y*b.y+a.z*b.z;
  for (const v of [p,x,y]) assert.ok(Math.abs(Math.hypot(v.x,v.y,v.z)-1) < 1e-12);
  assert.ok(Math.abs(dot(p,x)) < 1e-12);
  assert.ok(Math.abs(dot(p,y)) < 1e-12);
  assert.ok(Math.abs(dot(x,y)) < 1e-12);
});

test("retrograde prime-meridian rate and time dependence are retained", () => {
  const v0 = bodyOrientationAtTdb("Venus", 2451545);
  const v1 = bodyOrientationAtTdb("Venus", 2451546);
  assert.ok(v1.primeMeridianDegrees < v0.primeMeridianDegrees);
  assert.ok(bodyOrientationAtTdb("Neptune", 2451546).primeMeridianDegrees !==
    bodyOrientationAtTdb("Neptune", 2451545).primeMeridianDegrees);
});
