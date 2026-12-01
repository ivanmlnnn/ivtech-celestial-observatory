# IVTECH Observatory — Data Accuracy and Validation Protocol

Revision: 2026-12-02
Status: protocol committed; full catalog ingestion and independent recomputation are not yet complete.

## 1. Authoritative reference data

### Solar eclipses
Primary reference: NASA/GSFC Five Millennium Catalog of Solar Eclipses, -1999 to +3000.
- Index: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html
- Field definitions: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatkey.html
- Coverage: 11,898 events (4,200 partial, 3,956 annular, 3,173 total, 569 hybrid).
- Century tables contain greatest-eclipse date/time (TD), adopted Delta-T, lunation, Saros, type, gamma, magnitude, geographic circumstances, path width and central-line duration for central events.

### Lunar eclipses
Primary reference: NASA/GSFC Five Millennium Catalog of Lunar Eclipses, -1999 to +3000.
- Index: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html
- Field definitions: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatkey.html
- Coverage: 12,064 events (4,378 penumbral, 4,207 partial, 3,479 total).
- Records include greatest-eclipse TD, adopted Delta-T, Saros, type, gamma, penumbral/umbral magnitude, phase durations in minutes, and sublunar geographic coordinates.

NASA catalog values are reference observations/predictions produced by the catalog's own model. They must not be relabeled as independent IVTECH results.

## 2. Ephemeris hierarchy

Use JPL Horizons / DE440 or DE441 as the solar-system reference:
- Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- DE440/DE441 paper and scope: https://ssd.jpl.nasa.gov/doc/de440_de441.html

Selection policy:
- Prefer DE440 for modern-era work within its supported interval (approximately 1550–2650).
- Prefer DE441 for long-span work where its longer integration interval is needed; document that it is less accurate than DE440 in the current century.
- Record the exact ephemeris, target, center, reference frame, vector type, correction setting, units, and time scale for every downloaded reference series.
- Do not call a low-precision Keplerian approximation a JPL ephemeris.

## 3. Time-scale discipline

Never treat UTC, UT1, TT, and TDB as interchangeable:
- TDB: independent variable for planetary ephemeris dynamics and state vectors.
- TT: terrestrial atomic time used in many observer tables.
- UT1: Earth rotation angle and Earth-fixed observer geometry.
- UTC: civil clock scale; convert using leap seconds and Earth-orientation data as appropriate.
- Delta-T = TT - UT1; DUT1 = UT1 - UTC.

Store each source timestamp with its original scale. Convert only through an explicit, versioned conversion module. For ancient events, Delta-T uncertainty can dominate local clock-time uncertainty; expose it in the UI and do not display false second-level precision.

## 4. Duration semantics

### Solar
- P1→P4: local partial-phase duration for a named observer.
- P2→P3: local totality or annularity duration for a named observer.
- NASA central-line duration: duration on the central path at greatest eclipse; not local P1→P4 and not a universal duration.
- For partial-only events, P2/P3 do not exist.
- For hybrid events, type and duration can vary along the path; retain location-specific contacts.

### Lunar
- P1→P4: penumbral phase.
- U1→U4: partial umbral phase.
- U2→U3: totality.
- NASA's published phase durations are in minutes. Preserve the exact source value and separately store a normalized seconds value.
- Missing/not-applicable phase is null, never zero.

## 5. Data model and provenance

Each imported record must retain:
- stable event ID, catalog family, source URL, source table/century, source row identifier;
- original raw row and parser version;
- date/calendar convention, greatest-eclipse time and original time scale;
- Delta-T and its source/model/version;
- type, Saros, gamma, magnitudes and source geographic fields;
- source durations with original units;
- IVTECH-computed contacts and durations in separate fields;
- observer coordinates/elevation where local circumstances are calculated;
- ephemeris/model commit, numerical tolerances, uncertainty budget and run timestamp.

Never overwrite source values with normalized or computed values.

## 6. Validation protocol

1. Import every century table and verify row counts against NASA's published per-century totals.
2. Preserve raw source rows and calculate a checksum for every downloaded source file.
3. Test parsing on negative years, BCE/CE boundaries, Julian/Gregorian calendar transition, missing fields, and special eclipse types.
4. Validate numerical geometry against JPL Horizons states with matched epoch, frame, center, units and time scale.
5. Reproduce catalogue event classification and greatest-eclipse times before attempting contact-time fitting.
6. Validate contact roots against NASA catalog contacts/maps and independent observed contact records where available.
7. Keep a held-out historical test set; do not tune model constants on the held-out events.
8. Report bias, MAE, RMSE, median absolute error, 95th percentile, maximum error, and uncertainty coverage separately for:
   - greatest-eclipse instant,
   - each contact (P1/P2/P3/P4 or U1/U2/U3/U4),
   - phase durations,
   - local visibility and path position.
9. Publish future forecasts with immutable model/version metadata; append later observations and residuals rather than rewriting the forecast.

## 7. Accuracy claims and current implementation boundary

A small Kepler-equation residual proves only that the numerical solver solved that equation. It does not prove the orbital elements, time conversion, ephemeris, eclipse geometry, or predicted contact times are accurate.

The existing duration utility computes elapsed time only when contact instants are supplied. It is not an eclipse-contact solver. The current low-precision Kepler module is not DE440/DE441. Until the full NASA rows are imported, count-checked, and independently recomputed, do not claim that IVTECH has recalculated all 23,962 catalogue events.

The 3D scene, Galactic circular-orbit estimate, and any simplified rotation animation must retain explicit schematic/approximation labels until they are driven by validated physical models.

## 8. Reproducible reference URLs

- NASA solar catalog: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html
- NASA solar key: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatkey.html
- NASA lunar catalog: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html
- NASA lunar key: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatkey.html
- JPL Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- JPL DE440/DE441: https://ssd.jpl.nasa.gov/doc/de440_de441.html
