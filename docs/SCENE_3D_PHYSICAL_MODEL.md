# 3D Scene State and Physical Rotation

The scene adapter is deliberately separate from the renderer. It does not use
random positions, arbitrary orbit radii, or animation-frame increments as
physical motion. A renderer should request a state for a simulation epoch and
draw the returned positions and body orientation.

## Contract

- Epoch: Julian Date TDB.
- Input positions: heliocentric ecliptic J2000 Cartesian coordinates in AU.
- Input velocities: same frame, AU/day.
- The Sun is required and defines the origin.
- `auToScene` is a display-only scale; physical distances remain available.
- Each frame is reconstructed from its epoch, so pausing, scrubbing, or
  reversing the simulation does not accumulate numerical visual drift.
- Planetary spin uses compact IAU/WGCCRE-style pole and prime-meridian models.
  Venus and Uranus retain their negative prime-meridian rates.
- The Sun's listed period is an equatorial reference only: solar differential
  rotation means different latitudes rotate at different rates.

## Renderer integration requirements

1. Keep the galaxy/starfield on a separate background layer (or environment
   texture) behind the 3D viewport. Do not draw stars as a flat overlay inside
   the planet scene.
2. Put the Sun at the heliocentric origin; render planets from
   `positionScene`, not hand-authored orbit radii.
3. Orient each globe using `poleEclipticJ2000` and
   `primeMeridianAxisEclipticJ2000`; do not rotate every sphere around the
   same screen-space axis.
4. Derive orbital trails by sampling the same ephemeris provider at nearby
   TDB epochs. Never draw a circular ring as if it were the actual orbit unless
   it is explicitly labelled schematic.
5. Use physical body radii from a separately sourced constants table. Any
   visible size exaggeration must be disclosed; true-scale Sun/planet radii
   alongside AU distances make planets nearly invisible.
6. Advance simulation time by changing JD TDB and rebuilding the frame. Do not
   increment mesh angles with arbitrary `dt` constants.
7. If no ephemeris is available for the requested date, show a clear
   unavailable/approximate state rather than silently extrapolating.

## Limits

This module consumes, but does not calculate, ephemeris states. It is not yet
connected to the production Vercel page, does not download DE440/DE441, and
does not claim validated planetary positions. Its orientation coefficients
are principal-rotation approximations; high-precision display requires the
appropriate IAU model terms, including periodic terms where applicable.
