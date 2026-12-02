# N-body dynamics foundation

Status: implemented as a Newtonian research module; not yet validated against JPL DE440/DE441 and not production-grade ephemeris.

## What is implemented

- `src/science/nbody.js` implements point-mass Newtonian accelerations for an arbitrary list of bodies.
- A fixed-step velocity-Verlet integrator supports forward and backward propagation.
- Diagnostics report Newtonian kinetic/potential/total energy, linear momentum, angular momentum, and relative energy change.
- Inputs and outputs use caller-supplied consistent units. Recommended convention for solar-system work is AU, day, and GM in AU^3/day^2.

## Equations

For body i:

\[
\mathbf a_i = \sum_{j \ne i} \mu_j
\frac{\mathbf r_j-\mathbf r_i}{|\mathbf r_j-\mathbf r_i|^3},
\qquad \mu_j=Gm_j.
\]

Velocity-Verlet:

\[
\mathbf r_{n+1}=\mathbf r_n+\mathbf v_n\Delta t+
\tfrac12\mathbf a_n\Delta t^2
\]

\[
\mathbf v_{n+1}=\mathbf v_n+
\tfrac12(\mathbf a_n+\mathbf a_{n+1})\Delta t.
\]

## Important limitations

This is a deliberately transparent Newtonian baseline. It does not include:
- post-Newtonian/PPN terms or solar Lense–Thirring acceleration,
- relativistic time transformations,
- extended-body multipoles, oblateness, tides, spin-orbit coupling, or mass loss,
- asteroid/KBO populations or fitted initial conditions,
- adaptive step-size/error control or validated long-term error bounds,
- DE440/DE441 initial states, reference-frame transformations, or comparison fixtures.

A small energy drift in a toy two-body test is only an integrator sanity check. It is not evidence of planetary ephemeris accuracy. The module must not be used to claim eclipse timing or planetary positions are accurate until its initial conditions, units, frames, time scales, force model, and output are compared with an independent reference.

## Required next validation stages

1. Verify velocity-Verlet convergence by halving the step repeatedly and checking the expected second-order global convergence.
2. Compare the same epochs and frame with JPL DE440 for its supported modern interval; use DE441 for longer historical integrations with documented limitations.
3. Fit no parameters on the held-out comparison epochs.
4. Add PPN corrections and perturbing bodies only with verified equations and test fixtures.
5. Publish residuals for position and velocity per body and epoch; include maximum, RMS, and uncertainty.
6. Keep the release gate closed until every required comparison passes predeclared tolerances.

## Reference

Park et al. (2021), *The JPL Planetary and Lunar Ephemerides DE440 and DE441*:
https://ssd.jpl.nasa.gov/doc/Park.2021.AJ.DE440.pdf
