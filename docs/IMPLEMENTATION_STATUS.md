# Implementation status — 2026-12-02

This file separates code that exists from science that has actually been validated.

## Added to this repository

- `src/science/kepler.js`: a low-precision elliptic two-body solver with safeguarded Newton iteration and bisection fallback.
- `keplerianPosition`: orbital-plane coordinates transformed into a declared heliocentric ecliptic frame, with an explicit TDB Julian-date input and optional element-validity bounds.
- `tests/kepler.test.mjs`: numerical tests for angle wrapping, circular orbits, representative eccentricities, periapsis radius, and validity-interval rejection.
- `npm test`: Node's built-in test runner.

## What these tests establish

They test the implementation of the Kepler equation and the coordinate transformation under supplied orbital elements. They do **not** establish that any particular planet's elements are accurate, that positions agree with JPL DE440/DE441, or that eclipse forecasts match observations.

## Not implemented / not validated yet

- UTC/TAI/TT/TDB/UT1 conversion backed by versioned leap-second and Earth-orientation data.
- DE440/DE441 reference comparison and quantitative residual report.
- Independent solar and lunar eclipse contact solvers.
- Historical held-out eclipse validation and immutable future forecast ledger.
- Galactic gravitational-potential integration and uncertainty propagation.
- Wiring this science core into the production website's 3D scene and panels.

## Important integration note

The production application's complete source has not yet been imported into this repository. Do not replace or claim to have corrected the deployed application until its full source is available and reviewed. The Kepler core here is an independently testable foundation, not a drop-in patch to the existing website.
