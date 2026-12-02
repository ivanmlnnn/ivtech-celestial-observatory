/**
 * IVTECH Celestial Observatory — authoritative public-data adapters.
 *
 * These adapters retrieve reference data only. They do not turn catalogues
 * into predictions and do not claim that NASA/USNO endorse IVTECH models.
 * Run from a server/edge function when upstream CORS is unavailable.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DONKI_TYPES = new Set(["CME", "FLR", "GST", "SEP", "IPS", "MPC", "RBE", "HSS", "RBE"]);

function assertDate(value, name) {
  if (typeof value !== "string" || !ISO_DATE.test(value) || Number.isNaN(Date.parse(value + "T00:00:00Z"))) {
    throw new TypeError(`${name} must be a valid YYYY-MM-DD date`);
  }
}

function assertRange(startDate, endDate) {
  assertDate(startDate, "startDate");
  assertDate(endDate, "endDate");
  if (startDate > endDate) throw new RangeError("startDate must be on or before endDate");
}

/** USNO structured annual solar-eclipse list (documented range: 1800–2050). */
export function usnoSolarEclipsesByYearUrl(year) {
  if (!Number.isInteger(year) || year < 1800 || year > 2050) {
    throw new RangeError("USNO solar-eclipse year endpoint supports 1800–2050");
  }
  return `https://aa.usno.navy.mil/api/eclipses/solar/year?year=${year}`;
}

/**
 * USNO local solar-eclipse circumstances. The documented calculator data
 * coverage is 2017–2024; this adapter deliberately refuses unsupported years.
 */
export function usnoSolarEclipseLocalUrl({ date, latitude, longitude, height = 0 }) {
  assertDate(date, "date");
  const year = Number(date.slice(0, 4));
  if (year < 2017 || year > 2024) {
    throw new RangeError("USNO local solar-eclipse circumstances are documented for 2017–2024");
  }
  if (![latitude, longitude, height].every(Number.isFinite) ||
      latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new RangeError("Provide finite latitude [-90,90], longitude [-180,180], and height in metres");
  }
  const url = new URL("https://aa.usno.navy.mil/api/eclipses/solar/date");
  url.searchParams.set("date", date);
  url.searchParams.set("coords", `${latitude}, ${longitude}`);
  url.searchParams.set("height", String(height));
  return url.toString();
}

/**
 * NASA CCMC DONKI event endpoint (post-2026-09-30 official base).
 * DONKI is space-weather event data, not an eclipse catalogue or general news feed.
 */
export function donkiEventUrl(type, { startDate, endDate }) {
  const eventType = String(type).toUpperCase();
  if (!DONKI_TYPES.has(eventType)) throw new TypeError("Unsupported DONKI event type");
  assertRange(startDate, endDate);
  const url = new URL(`https://ccmc.gsfc.nasa.gov/DONKI-API/get/${eventType}`);
  url.searchParams.set("startDate", startDate);
  url.searchParams.set("endDate", endDate);
  return url.toString();
}

/** Official NASA catalogue landing pages; these are reference tables, not JSON APIs. */
export const NASA_ECLIPSE_CATALOGS = Object.freeze({
  solar: "https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html",
  lunar: "https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html",
});

/** Official NASA news/RSS and image-data endpoints. */
export const NASA_FEEDS = Object.freeze({
  newsReleases: "https://www.nasa.gov/news-release/feed/",
  allNews: "https://www.nasa.gov/feed/",
  apodJson: "https://science.nasa.gov/wp-json/wp/v2/apod-basic",
  imageSearch: "https://images-api.nasa.gov/search",
});

/** Fetch JSON with explicit HTTP and parse errors; pass an injected fetch in tests. */
export async function fetchReferenceJson(url, fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch API implementation is required");
  const response = await fetchImpl(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Reference source returned HTTP ${response.status}: ${url}`);
  try {
    return await response.json();
  } catch {
    throw new Error(`Reference source returned invalid JSON: ${url}`);
  }
}
