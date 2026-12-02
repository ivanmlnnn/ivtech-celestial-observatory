# Implementation status — 2026-12-02

This file separates code that exists from science that has actually been validated.

## Added to this repository

- `src/science/kepler.js`: low-precision elliptic two-body solver with safeguarded Newton iteration and bisection fallback.
- `src/science/nbody.js`: Newtonian point-mass N-body acceleration and fixed-step velocity-Verlet integrator, with energy/momentum/angular-momentum diagnostics.
- `src/science/eclipse-duration.js`: elapsed-time and eclipse-phase duration utilities; these consume supplied contacts and do not calculate them.
- `tests/kepler.test.mjs` and `tests/nbody.test.mjs`: numerical and invariant test cases.
- Documentation: scientific specification, N-body limitations, eclipse duration semantics, and independent-reference matrix.

## What has been checked so far

- The Kepler tests are present, but their existence alone is not a claim of ephemeris accuracy.
- A separate inline JavaScript sanity experiment of the same velocity-Verlet equations on an equal-mass circular binary conserved total energy to a relative change of approximately (5.8\times10^{-14}) over 1,000 steps at dt = 0.001 (consistent units). This is a toy integrator sanity check, not a run of the repository's `npm test` suite and not a planetary validation result.
- The repository test suite still needs to be run in its actual project environment and the test files need CI execution.

## Not implemented / not validated yet

- Versioned UTC/TAI/TT/TDB/UT1 conversion, leap-second table, and EOP/DUT1 ingestion.
- JPL DE440/DE441 initial conditions, kernels, frame/time conversions, and quantitative position/velocity residual report.
- PPN/relativistic force terms and additional perturbing populations needed to reproduce a DE440-class model.
- Independent solar and lunar eclipse contact solvers.
- Historical held-out eclipse validation and immutable future forecast ledger.
- Galactic gravitational-potential integration and uncertainty propagation.
- Body rotation/orientation dynamics beyond a future IAU/WGCCRE data-driven module.
- Wiring this science core into the production website's 3D scene and panels.

## Release status

**BLOCKED — DO NOT DEPLOY.** The N-body module is a Newtonian research baseline only. No claim is made that it predicts real planetary positions to a specified accuracy. Release requires reproducible test execution, step-size convergence, DE440/DE441 comparisons on frozen epochs, documented residuals and uncertainties, and the separately specified eclipse validation gate.

## Important integration note

The production application's complete source has not yet been imported into this repository. Do not replace or claim to have corrected the deployed application until its full source is available and reviewed. The science core here is an independently testable foundation, not a drop-in patch to the existing website.
