# IVTECH Celestial Observatory

An astronomy and time-modeling project by IVTECH.

## Project status

This repository currently contains the project documentation baseline. The deployed website source has not yet been imported into this repository, so this README does not claim that the application code or scientific corrections have been pushed.

## Scientific validation policy

Historical observations are validation data, not values to be copied into the prediction engine. The same independent model must be evaluated against historical events and then used, unchanged, to predict future events.

A model is not considered validated merely because it displays a historical catalogue or converges numerically.

## Current implementation audit (production build reviewed 2026-12-02)

The deployed page was reviewed, but the complete source file could not be retrieved through the available deployment-file response. Findings below are limited to the visible production implementation and must be rechecked against the full source before code changes are committed.

### Planetary positions

- The page uses approximate JPL-style Keplerian elements with linear rates over a stated 1800–2050 range.
- Solving Kepler's equation by Newton iteration is mathematically appropriate for an elliptic two-body orbit. A tiny solver residual only demonstrates numerical convergence; it does not establish ephemeris accuracy.
- Benchmark computed positions against JPL Horizons/DE440 over a documented sample of dates and report angular and distance residuals.
- Do not extrapolate the linear-element model beyond its supported interval without a separately validated model.

### Time scales

- Keep civil UTC, Earth-rotation UT1, and dynamical TT/TDB distinct.
- Earth rotation/sidereal angle requires UT1; high-precision solar-system ephemerides generally use TDB (or a clearly documented compatible time argument).
- Apply and document UTC↔UT1 and UTC↔TT conversions, including DUT1 and ΔT where relevant. Never silently label a dynamical time as UTC.

### Solar and lunar eclipses

- A historical NASA eclipse catalogue is a reference dataset, not an independent prediction engine.
- Implement an independent Sun–Earth–Moon geometry solver and derive contact circumstances from the model: solar P1–P4 and lunar P1–P4/U1–U4 as applicable, greatest eclipse, gamma, magnitude, and shadow geometry.
- Validate on historical eclipses not used to tune the model, then run the unchanged model forward for future eclipses.
- Report sample size, date range, mean/RMS/95th-percentile/maximum timing error, location/path error, ΔT assumptions, and uncertainty bounds.

### Galactic calendar

- The displayed circular-orbit approximation uses R0 = 8.2 kpc and V0 = 233 km/s, yielding an approximate Galactic orbital period of about 216.2 million years.
- This is a simplified circular model, not a validated reconstruction of the Sun's full Galactic trajectory. It omits radial/vertical motion, non-axisymmetric structure, perturbations, and uncertainty propagation.
- Label it as an illustrative estimate until compared with a documented Galactic potential and observational constraints.

### 3D scene and planetary rotation

- The reviewed production scene uses schematic orbital placement and visual mesh rotation; it should not be presented as a physically accurate real-time ephemeris unless connected to the validated position and orientation model.
- Review rotation conventions carefully. Neptune's IAU pole/prime-meridian model and atmospheric rotation-system periods are not interchangeable; document the adopted reference system and reconcile the displayed 16.11-hour value with the IAU rotation expression before treating it as validated.

## Acceptance criteria

1. Full source code is committed and reproducible.
2. Time-scale conversions are explicit and tested.
3. Ephemerides are benchmarked against an independent reference.
4. Eclipse contacts are computed independently and compared against historical observations.
5. The same frozen model is used for held-out historical validation and future prediction.
6. Galactic-orbit claims are bounded by the actual dynamical model.
7. Tests, data provenance, assumptions, model version, and uncertainty are published.

## Reference data and standards

- NASA/JPL Horizons: https://ssd.jpl.nasa.gov/horizons/
- NASA GSFC solar eclipse catalogues: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html
- NASA GSFC lunar eclipse catalogues: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html
- NASA explanation of Delta T: https://eclipse.gsfc.nasa.gov/SEhelp/deltaT.html
- IAU Working Group on Cartographic Coordinates and Rotational Elements (WGCCRE): https://doi.org/10.1007/s10569-017-9805-5
