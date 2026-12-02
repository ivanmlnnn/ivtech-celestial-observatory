/**
 * IVTECH Celestial Observatory — authoritative public-data adapters.
 * Reference data only: these adapters do not generate IVTECH predictions.
 * Proxy requests through a server/edge function if browser CORS blocks them.
 */
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DONKI_TYPES = new Set(["CME", "FLR", "GST", "SEP", "IPS", "MPC", "RBE", "HSS"]);

function assertDate(value, name) {
  if (typeof value !== "string" || !ISO_DATE.test(value)) {
    throw new TypeError(`${name} must be a valid YYYY-MM-DD date`);
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new TypeError(`${name} must be a real calendar date in YYYY-MM-DD format`);
  }
}
function assertRange(startDate, endDate) {
  assertDate(startDate, "startDate");
  assertDate(endDate, "endDate");
  if (startDate > endDate) throw new RangeError("startDate must be on or before endDate");
}

/** USNO structured annual solar-eclipse list (1800–2050). */
export function usnoSolarEclipsesByYearUrl(year) {
  if (!Number.isInteger(year) || year < 1800 || year > 2050) {
    throw new RangeError("USNO solar-eclipse year endpoint supports 1800–2050");
  }
  return `https://aa.usno.navy.mil/api/eclipses/solar/year?year=${year}`;
}

/** USNO local solar-eclipse circumstances calculator (2017–2026). */
export function usnoSolarEclipseLocalUrl({ date, latitude, longitude, height = 0 }) {
  assertDate(date, "date");
  const year = Number(date.slice(0, 4));
  if (year < 2017 || year > 2026) {
    throw new RangeError("USNO local solar-eclipse circumstances support 2017–2026");
  }
  if (![latitude, longitude, height].every(Number.isFinite) ||
      latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180 ||
      height < -90 || height > 10999) {
    throw new RangeError("Provide latitude [-90,90], longitude [-180,180], and height [-90,10999] metres");
  }
  const url = new URL("https://aa.usno.navy.mil/api/eclipses/solar/date");
  url.searchParams.set("date", date);
  url.searchParams.set("coords", `${latitude}, ${longitude}`);
  url.searchParams.set("height", String(height));
  return url.toString();
}

/** NASA CCMC DONKI (new official API base from 2026-09-30). */
export function donkiEventUrl(type, { startDate, endDate }) {
  const eventType = String(type).toUpperCase();
  if (!DONKI_TYPES.has(eventType)) throw new TypeError("Unsupported DONKI event type");
  assertRange(startDate, endDate);
  const url = new URL(`https://ccmc.gsfc.nasa.gov/DONKI-API/get/${eventType}`);
  url.searchParams.set("startDate", startDate);
  url.searchParams.set("endDate", endDate);
  return url.toString();
}

/** NASA GSFC catalogue pages are published reference tables, not JSON APIs. */
export const NASA_ECLIPSE_CATALOGS = Object.freeze({
  solar: "https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html",
  lunar: "https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html",
});
export const NASA_FEEDS = Object.freeze({
  newsReleases: "https://www.nasa.gov/news-release/feed/",
  allNews: "https://www.nasa.gov/feed/",
  apodJson: "https://science.nasa.gov/wp-json/wp/v2/apod-basic",
  imageSearch: "https://images-api.nasa.gov/search",
});

/** Fetch JSON with explicit HTTP/parse errors; inject fetch in tests. */
export async function fetchReferenceJson(url, fetchImpl = globalThis.fetch) {
  if (typeof fetchImpl !== "function") throw new TypeError("A Fetch API implementation is required");
  const response = await fetchImpl(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Reference source returned HTTP ${response.status}: ${url}`);
  try { return await response.json(); }
  catch { throw new Error(`Reference source returned invalid JSON: ${url}`); }
}
