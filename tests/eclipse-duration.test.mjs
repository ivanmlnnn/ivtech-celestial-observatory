import test from "node:test";
import assert from "node:assert/strict";
import {
  durationBetween, calculateEclipseDurations, lunarCatalogDurations
} from "../src/science/eclipse-duration.js";

test("durationBetween calculates elapsed seconds across minute boundary", () => {
  const d = durationBetween("2026-08-12T10:00:30Z", "2026-08-12T10:02:00Z");
  assert.equal(d.seconds, 90);
  assert.equal(d.minutes, 1.5);
});

test("durationBetween rejects timezone-free and reversed instants", () => {
  assert.throws(() => durationBetween("2026-01-01T00:00:00", "2026-01-01T01:00:00Z"));
  assert.throws(() => durationBetween("2026-01-01T01:00:00Z", "2026-01-01T00:00:00Z"));
});

test("solar and lunar phase durations use their correct contacts", () => {
  const contacts = {
    P1: "2026-01-01T00:00:00Z",
    P2: "2026-01-01T01:00:00Z",
    U1: "2026-01-01T01:10:00Z",
    U2: "2026-01-01T01:30:00Z",
    U3: "2026-01-01T02:00:00Z",
    U4: "2026-01-01T02:20:00Z",
    P3: "2026-01-01T02:30:00Z",
    P4: "2026-01-01T03:00:00Z"
  };
  const result = calculateEclipseDurations(contacts);
  assert.equal(result.solar.centralFromP2ToP3.seconds, 5400);
  assert.equal(result.lunar.totalityFromU2ToU3.seconds, 1800);
  assert.equal(result.lunar.umbralPartialFromU1ToU4.seconds, 4200);
});

test("lunar catalogue minute values convert to seconds; missing phase remains null", () => {
  const d = lunarCatalogDurations({
    penumbralMinutes: 245.6, partialMinutes: "-", totalMinutes: 0
  });
  assert.equal(d.penumbral.seconds, 14736);
  assert.equal(d.partial, null);
  assert.equal(d.total.seconds, 0);
});
