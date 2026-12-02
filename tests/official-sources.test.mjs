import test from "node:test";
import assert from "node:assert/strict";
import {
  usnoSolarEclipsesByYearUrl, usnoSolarEclipseLocalUrl, donkiEventUrl,
  NASA_ECLIPSE_CATALOGS, NASA_FEEDS, fetchReferenceJson,
} from "../src/data/official-sources.js";

test("USNO annual solar eclipse URL enforces 1800–2050", () => {
  assert.equal(usnoSolarEclipsesByYearUrl(2026), "https://aa.usno.navy.mil/api/eclipses/solar/year?year=2026");
  assert.throws(() => usnoSolarEclipsesByYearUrl(2051), RangeError);
});
test("USNO local circumstances validate 2017–2026 and coordinates", () => {
  const url = new URL(usnoSolarEclipseLocalUrl({
    date: "2026-08-12", latitude: 32.78, longitude: -96.8, height: 130,
  }));
  assert.equal(url.searchParams.get("coords"), "32.78, -96.8");
  assert.equal(url.searchParams.get("height"), "130");
  assert.throws(() => usnoSolarEclipseLocalUrl({ date: "2027-08-02", latitude: 0, longitude: 0 }), RangeError);
  assert.throws(() => usnoSolarEclipseLocalUrl({ date: "2026-02-31", latitude: 0, longitude: 0 }), TypeError);
  assert.throws(() => usnoSolarEclipseLocalUrl({ date: "2026-08-12", latitude: 91, longitude: 0 }), RangeError);
});
test("DONKI URL uses migrated CCMC endpoint and validates event type/date range", () => {
  const url = new URL(donkiEventUrl("FLR", { startDate: "2026-11-01", endDate: "2026-11-30" }));
  assert.equal(url.origin, "https://ccmc.gsfc.nasa.gov");
  assert.equal(url.pathname, "/DONKI-API/get/FLR");
  assert.equal(url.searchParams.get("startDate"), "2026-11-01");
  assert.throws(() => donkiEventUrl("UNKNOWN", { startDate: "2026-01-01", endDate: "2026-01-02" }), TypeError);
  assert.throws(() => donkiEventUrl("CME", { startDate: "2026-02-01", endDate: "2026-01-01" }), RangeError);
});
test("official catalogue and NASA news sources are clearly separated", () => {
  assert.match(NASA_ECLIPSE_CATALOGS.solar, /SEcat5/);
  assert.match(NASA_ECLIPSE_CATALOGS.lunar, /LEcat5/);
  assert.match(NASA_FEEDS.newsReleases, /news-release\/feed/);
  assert.match(NASA_FEEDS.apodJson, /apod-basic/);
});
test("JSON fetch helper reports upstream and parse failures", async () => {
  await assert.rejects(fetchReferenceJson("https://example.invalid", async () => ({ ok: false, status: 503 })), /HTTP 503/);
  await assert.rejects(fetchReferenceJson("https://example.invalid", async () => ({
    ok: true, json: async () => { throw new SyntaxError("bad json"); },
  })), /invalid JSON/);
});
