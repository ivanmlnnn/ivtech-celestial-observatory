# Official data sources, provenance and validation

| Need | Source | Scope and limitation |
|---|---|---|
| Solar eclipse history | [NASA GSFC Five Millennium Solar Eclipse Catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html) | Published catalogue tables, 2000 BCE–3000 CE; not a general JSON API |
| Lunar eclipse history | [NASA GSFC Five Millennium Lunar Eclipse Catalog](https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html) | Published reference catalogue; not a general JSON API |
| Annual solar eclipse list | [USNO API](https://aa.usno.navy.mil/data/api.html) | Structured JSON, 1800–2050 |
| Local solar eclipse circumstances | [USNO Solar Eclipse Computer](https://aa.usno.navy.mil/data/SolarEclipses) | 2017–2026; UT1 event times, local circumstances |
| Solar flares, CMEs, geomagnetic storms, SEP, IPS, MPC, RBE, HSS | [NASA CCMC DONKI](https://ccmc.gsfc.nasa.gov/DONKI/) | Space-weather event database, not eclipse data or guaranteed operational forecasts |
| NASA news | [NASA RSS feeds](https://www.nasa.gov/rss-feeds/) | Official news/site feeds |
| Astronomy picture/story | [NASA APOD](https://science.nasa.gov/asset/websites/) | Editorial astronomy content, not an ephemeris |
| NASA imagery | [NASA Image and Video Library API](https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf) | Searchable media assets, not necessarily calibrated science observations |

## Endpoint details

DONKI's official API base changed on 2026-09-30 to
`https://ccmc.gsfc.nasa.gov/DONKI-API/get/{EVENT_TYPE}`. Endpoint paths and
request parameters remain unchanged from the legacy API. Use the current CCMC
API guide for exact schema and allowed parameters.

USNO's annual solar eclipse API supports 1800–2050. Its local circumstances
calculator is documented for 2017–2026. Local circumstances use UT1 and the
service's stated adopted solar/lunar radii and topocentric contact calculation.
This is a reference service, not an independent validation of IVTECH's code.

## Scientific integrity requirements

1. Store source, original URL, retrieval time, provider event ID, time scale,
   raw response, and parser/schema version for every imported item.
2. Mark NASA/USNO catalogue and API records as **reference data**, never as
   IVTECH model predictions.
3. Keep IVTECH calculations separate, with model version, ephemeris inputs,
   UTC/TAI/TT/TDB/UT1 conversions, ΔT/DUT1 assumptions and uncertainty.
4. Validate on held-out historical events. Report sample size/date span, bias,
   MAE, RMSE, median absolute error, p95 and maximum residual.
5. Unit tests verify software behaviour, not astronomical accuracy.
6. DONKI says its real-time information/simulations are for prototyping and
   research and are supplied as-is. NOAA SWPC is the US official operational
   space-weather forecast source.
7. Implement server-side caching, retry/backoff, rate limits, provenance and
   stale-data labels. Do not assume browser CORS or API availability.
8. NASA GSFC eclipse catalogues are web tables; a robust import/parser and
   source-by-source reconciliation are still required before claiming that
   full eclipse history is synchronized.

## Current implementation boundary

`src/data/official-sources.js` currently builds validated source URLs and
provides a JSON fetch helper. It does not yet implement scheduled ingestion,
persistent storage, RSS parsing, catalogue scraping, cache invalidation,
UI panels, or independent eclipse contact calculations.
