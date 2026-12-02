# Official data integration and provenance

## Source roles

| Need | Source | What it is / is not |
|---|---|---|
| Solar-eclipse history and long-range catalogue | [NASA GSFC Five Millennium Solar Eclipse Catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html) | Authoritative published catalogue tables for 2000 BCE–3000 CE; not a general JSON API and not IVTECH's prediction engine |
| Lunar-eclipse history and long-range catalogue | [NASA GSFC Five Millennium Lunar Eclipse Catalog](https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html) | Published reference catalogue; not a general JSON API |
| Annual solar eclipse list | [USNO Astronomical Applications API](https://aa.usno.navy.mil/data/api.html) | Structured API, year endpoint documented for 1800–2050 |
| Local solar-eclipse circumstances | USNO API | Documented calculator coverage 2017–2024; UT1 times, ΔT and local circumstances are returned by the service |
| Solar flares, CMEs, geomagnetic storms and other space-weather events | [NASA CCMC DONKI](https://ccmc.gsfc.nasa.gov/DONKI/) | Near-real-time/research event database; not an eclipse catalogue and not an operational forecast guarantee |
| NASA news | [NASA RSS feeds](https://www.nasa.gov/rss-feeds/) | News-release and site-content feeds |
| Astronomy image/story | [NASA APOD Basic JSON](https://science.nasa.gov/wp-json/wp/v2/apod-basic) | Daily astronomy content, not a scientific ephemeris |
| NASA imagery search | [NASA Image and Video Library API](https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf) | Searchable NASA media assets, not necessarily observational measurement data |

## Endpoint migration

DONKI's official API host migrated on 30 September 2026. Use
`https://ccmc.gsfc.nasa.gov/DONKI-API/get/{EVENT_TYPE}`; do not hard-code the
retired `kauai.ccmc.gsfc.nasa.gov` host. Check the current CCMC API reference
before adding event types or relying on undocumented response fields.

## Accuracy and validation rules

1. Preserve source name, source URL, retrieval timestamp, event identifier,
   source time scale, and raw response for every imported record.
2. Mark catalogue/API records as **reference data**. Never present them as
   IVTECH-computed predictions.
3. Keep computed predictions in a separate dataset with model version,
   input ephemeris, ΔT/UT1 assumptions, uncertainty, and calculation timestamp.
4. Compare IVTECH predictions to held-out catalogue events. Do not tune on the
   same events used for the reported validation metrics.
5. Report residuals (mean bias, MAE, RMSE, median, p95, maximum) and sample
   count/date range. A passing unit test only verifies software behaviour.
6. NASA CCMC states DONKI real-time data/simulations are research/prototyping
   quality and provided as-is. Label the UI accordingly.
7. Browser clients may encounter CORS restrictions. Proxy/cache feeds and APIs
   through a server/edge function; do not expose secrets or repeatedly poll
   upstream services. Respect each provider's fair-use policy.

## Implementation

`src/data/official-sources.js` provides validated URL builders and a small
JSON fetch helper. It intentionally does not scrape NASA catalogue HTML or
invent a unified "NASA eclipse API". A server adapter still needs to parse RSS
and the catalogue tables, cache responses, and map each provider's schema
without discarding provenance.
