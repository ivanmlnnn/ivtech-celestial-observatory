# IVTECH Celestial Observatory — Scientific Model and Validation Specification

Status: specification, not a claim that the current application implements these equations.
Revision: 2026-12-02

## 1. Scientific claim and falsifiability

The project must make bounded, testable claims. A model can be checked against the past and used to forecast the future, but no future event can be empirically proven before it occurs. A future prediction becomes an additional validation case only after independent observations are available.

Use three distinct datasets:
- **Calibration data:** observations allowed to estimate model parameters.
- **Held-out historical validation data:** observations never used for fitting or parameter selection.
- **Future forecast ledger:** immutable, timestamped predictions published before the event; append observations and residuals only after the event.

Never call a match against a copied catalogue an independent validation. NASA eclipse catalogues are valuable reference products, but their own predictions use specified ephemerides and Delta-T assumptions (see references).

## 2. Time system and epochs

Represent an instant internally with an explicit time scale. Never store a bare date-time string without a scale.

- UTC: civil timestamp and user input/output.
- TAI: atomic time; UTC conversion requires the leap-second table.
- TT: TT = TAI + 32.184 seconds.
- TDB: dynamical time argument used by JPL planetary ephemerides; TT and TDB differ by a small periodic term.
- UT1: Earth rotation time; UT1 = UTC + DUT1 when the relevant Earth-orientation data are available.
- Delta-T: ΔT = TT − UT1 (or TD − UT in older source conventions). Document the convention used by each dataset.

For a given UTC instant, calculate and record all conversions and the source/version of leap seconds, DUT1/EOP, and Delta-T. For ancient epochs, publish an uncertainty interval for Delta-T; do not present a single exact local clock time as certain.

## 3. Ephemeris hierarchy

Preferred reference for high-accuracy solar-system vectors: JPL DE440/DE441 through Horizons or a documented equivalent. If IVTECH develops its own lower-order model, label it as such and measure its residuals against the reference.

For every body and epoch, define:
- origin/center (Sun, Earth-Moon barycenter, solar-system barycenter, or observer),
- reference frame (e.g. ICRF),
- coordinate type (geometric, astrometric, or apparent),
- time argument,
- units and correction options (light time, aberration, gravitational deflection where relevant).

Do not mix heliocentric elements, barycentric vectors, and topocentric apparent coordinates without explicit transformations.

### Kepler model (low-precision path)

For an elliptic two-body orbit:
- M = M0 + n(t − t0), normalized to a documented interval.
- Solve E − e sin(E) = M.
- Newton iteration: E_(k+1) = E_k − (E_k − e sin(E_k) − M)/(1 − e cos(E_k)).
- True anomaly: ν = 2 atan2(sqrt(1+e) sin(E/2), sqrt(1−e) cos(E/2)).
- Orbital-plane radius: r = a(1 − e cos(E)).
- Rotate by argument of periapsis, inclination, and ascending-node longitude into the declared inertial frame.

Validate the solver separately (residual and convergence tests), then validate the physical orbit against DE440/Horizons. A small Kepler residual is not an ephemeris-accuracy metric. Linear secular elements have a finite validity interval; never silently extrapolate them.

## 4. Solar eclipse engine

Use geocentric or barycentric ephemeris vectors with consistent frame and time scale. Derive Earth, Moon, and Sun relative vectors independently. Determine conjunction near new Moon, then solve the eclipse geometry and contact equations.

At a specified terrestrial observer:
- compute topocentric positions (including observer location and Earth orientation),
- compute apparent angular radii of Sun and Moon,
- compute their apparent center separation d,
- external contacts satisfy d = αSun + αMoon,
- internal contacts satisfy d = |αMoon − αSun|.

For global path and central-eclipse circumstances, use a rigorously implemented fundamental-plane/Besselian-elements method or an independently verified equivalent. Include Earth figure, lunar limb/topography where the claimed precision requires it, and atmospheric/refraction conventions where relevant.

Store and report P1/P2/P3/P4, greatest eclipse, gamma, magnitude, type, central-line/path geometry, and local circumstances. A simple angular-disc test is not sufficient to claim a high-precision global eclipse path.

## 5. Lunar eclipse engine

Find full Moon and evaluate the Moon's position relative to the Earth's umbral and penumbral shadow axes. Compute shadow radii at the Moon's distance using Sun–Earth geometry, with a clearly documented atmospheric enlargement convention for the umbra.

Solve the contact equations for penumbral and umbral entry/exit (P1/P4 and U1/U4), plus totality contacts U2/U3 when present. Report greatest eclipse, magnitude, and uncertainty. Validate penumbral and umbral geometry separately; do not confuse a penumbral eclipse with a partial or total umbral eclipse.

## 6. Historical validation protocol

For each event, preserve source provenance and distinguish:
1. eyewitness or instrumental observation,
2. independently published observed contact/time/location,
3. an ephemeris-based catalogue prediction,
4. IVTECH model output.

Never compare model output only with the same model family or a catalogue that copied its own inputs. Select held-out events spanning modern instrumented observations and older historical records. Historical reports may be imprecise or ambiguous; assign uncertainty rather than treating every written time as exact.

For event-time residuals e_i = prediction_i − observation_i, publish:
- sample count and date range,
- signed mean error (bias),
- mean absolute error,
- root-mean-square error,
- median and 95th percentile of absolute error,
- maximum absolute error,
- location/path cross-track and along-track error where applicable,
- uncertainty intervals and the fraction of observations covered,
- separate metrics by epoch and observation quality.

Publish the test-set selection and model version before calculating the final metrics. Never tune on the held-out test set and then report that same set as independent validation.

## 7. Future prediction protocol

Before each future event, publish a signed/hashed forecast record containing:
- model version and source commit,
- UTC and dynamical time,
- Delta-T/DUT1/EOP source and uncertainty,
- predicted contact times and locations,
- parameter set and ephemeris version,
- uncertainty interval and expected error range.

After the event, append independent observational results and calculate residuals. Do not edit the original forecast. A forecast that has not yet occurred is a prediction, not an observed proof.

## 8. Galactic orbit and Galactic calendar

The circular estimate T = 2πR/V is useful as a scale estimate only. With R = 8.2 kpc and V = 233 km/s, it gives approximately 216 million years. It assumes a circular orbit at a fixed radius and speed.

A physical reconstruction requires a Galactic gravitational potential Φ(x,t), initial six-dimensional phase-space coordinates and their covariance, and numerical integration:
- d²x/dt² = −∇Φ(x,t).
- Integrate both forward and backward with controlled tolerances.
- Include a documented axisymmetric potential and, only when supported, bar/spiral perturbations and time dependence.
- Propagate observational uncertainty (e.g. Monte Carlo samples) and publish a trajectory envelope.

Gaia astrometry and radial velocities constrain the present-day phase-space state and Galactic structure, but they do not make a multi-billion-year trajectory exact. Label a simple circular calendar as illustrative, not as a precise cosmic calendar.

## 9. Planetary rotation and 3D display

Use IAU/WGCCRE pole and prime-meridian conventions with the correct epoch and time argument. Distinguish solid-body rotation from atmospheric system rotation, especially for giant planets. Record the chosen system (e.g. System I/II/III) and do not combine a displayed period with an unrelated prime-meridian rate.

The 3D view must consume the same computed ephemeris/orientation state as the numerical panels. If it uses artistic offsets, call it schematic and provide a visible label. Never animate mesh rotation at an arbitrary frame-dependent speed and describe it as physical rotation.

## 10. Software and reproducibility requirements

- Separate modules: time_scales, ephemeris, earth_orientation, solar_eclipse, lunar_eclipse, galactic_dynamics, body_rotation, visualization, validation.
- Use SI units internally where practical; convert at UI boundaries.
- Add unit tests for time conversion, vector/frame transformations, Kepler residuals, limiting eclipse geometry, contact root finding, and numerical integrator convergence.
- Add integration tests against frozen, versioned external reference datasets.
- Store raw inputs, provenance, checksums, model configuration, outputs, and test reports.
- CI must fail if a scientific regression exceeds declared tolerances.
- UI must show model tier, epoch range, time scale, data source, uncertainty, and whether a value is observed, reference-predicted, or IVTECH-predicted.

## 11. Primary references

- JPL Horizons manual: https://ssd.jpl.nasa.gov/horizons/manual.html
- DE440/DE441 paper: https://ssd.jpl.nasa.gov/doc/Park.2021.AJ.DE440.pdf
- NASA Delta-T overview: https://eclipse.gsfc.nasa.gov/SEcat5/deltat.html
- NASA five-millennium solar eclipse catalogue: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html
- NASA lunar eclipse catalogue: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html
- NASA lunar eclipse prediction basis and Delta-T notes: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatkey.html
- IAU WGCCRE 2015: https://doi.org/10.1007/s10569-017-9805-5
