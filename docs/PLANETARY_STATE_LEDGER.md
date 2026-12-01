# Planetary state ledger

Status: implemented as a measurement/ledger layer for supplied N-body snapshots. It is not an ephemeris and does not generate real planetary initial conditions.

## Purpose

`src/science/planetary-ledger.js` converts chronological Cartesian snapshots into per-body records relative to a selected origin body (default: Sun). Each snapshot must include an explicit TDB Julian Date and the same body set in the same inertial frame and units.

## Quantities recorded

For each body relative to the origin:
- 3D distance.
- Relative speed.
- Radial velocity (positive means moving farther from the origin).
- Longitude in the input x-y plane, normalized to 0–360 degrees.
- Latitude in the input coordinate frame.
- Signed longitude change since the previous sample.
- Distance change since the previous sample.

The longitude is an ecliptic longitude only if the supplied x-y plane is the ecliptic plane and the frame orientation is defined accordingly. It is not automatically a change in orbital elements or a change in geocentric apparent position. A longitude difference is wrapped to the shortest signed interval [-180°, 180°).

## Interpretation and limits

- The ledger measures input states; it does not infer missing forces or reconstruct historical states.
- It does not calculate spin rate, axial precession, libration, or tidal evolution. Those require separate body-orientation and interior/tidal models.
- It does not label a body as accelerating, receding, or perturbing another body without evaluating the relevant vector quantities.
- Units are inherited from the caller. The same coordinate frame and units must be used for all bodies and all samples.
- TDB is required for the snapshot epochs, but this module does not convert UTC/TT/UT1 to TDB.
- No planetary catalogue or DE440/DE441 comparison has yet been ingested. Do not call the ledger a validated calendar of actual planet positions.

## Example record interpretation

If Saturn's `longitudeChangeSincePreviousSampleDeg` is +0.02, this means its origin-relative direction in the input x-y plane increased by 0.02 degrees between the two supplied snapshots. It does not by itself prove Saturn's orbital elements changed by that amount.

## Validation required before production

1. Supply JPL DE440/DE441 states with documented centre, frame, units, and TDB epochs.
2. Compare computed relative positions, distances, speeds, and angles against independently derived reference values.
3. Test daily, monthly, yearly, and long-baseline sampling, including angle wrap-around.
4. Compare the same epochs against a separately implemented ephemeris source.
5. Preserve provenance and uncertainty for each sample.

This ledger is a transparent foundation for a future date-by-date planetary calendar. It is not yet connected to the production 3D website.