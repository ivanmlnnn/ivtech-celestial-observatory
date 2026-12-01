# Independent reference matrix — IVTECH Observatory

Revision: 2026-12-02

This matrix deliberately separates independent methods from data products that share the same underlying model. Two websites agreeing is not independent validation if both consume the same NASA catalogue or the same Besselian elements.

## Solar and lunar eclipse references

| Source | Product / method | What to compare | Independence and limitations |
|---|---|---|---|
| NASA GSFC Five Millennium catalog | Solar/lunar event catalogues and phase durations | Event dates, type, Saros, gamma, magnitude, published phase durations | Primary baseline; not independent of NASA-derived products |
| NASA GSFC Besselian elements CSV | Per-eclipse Besselian polynomial coefficients | Global path, central-line geometry, contact calculations | Derived from the NASA canon; useful regression fixture, not independent from NASA catalogue |
| IMCCE | Six-millennium solar eclipse canon | Event occurrence, type, greatest eclipse, gamma and magnitude | Independent institutional calculation; model, constants and Delta-T differ, so compare with matched assumptions |
| US Naval Observatory (USNO) | Annual Almanac, MICA and eclipse API/local circumstances | Modern-era event times and local circumstances | Strong independent institutional cross-check; API solar local circumstances currently documented for 2017–2024, year listing 1800–2050 |
| NASA Scientific Visualization Studio | Eclipse path GIS, KML, shapefiles and city circumstances for selected events | Ground-track geometry, duration contours, local circumstances | Independent product pipeline for selected events, but may share NASA input elements; inspect product metadata |
| EclipseWise / Fred Espenak later six-millennium tables | Extended eclipse tables | Long-range event classification and timing | Useful cross-check, but authorship/model lineage overlaps NASA Espenak work; not fully independent |
| Swiss Ephemeris | Geometric eclipse calculations from ephemerides | Modern event circumstances and contacts | Independent implementation; check ephemeris and ΔT configuration |
| Astronomy Engine | Geometric eclipse calculations from ephemerides | Modern event circumstances and contacts | Independent implementation; verify version, input ephemeris and accuracy limits |
| Occult (David Herald) | Eclipse/occultation prediction software | Local contacts and observed occultation/eclipses where records exist | Independent software implementation; version and input data must be pinned |
| Historical observed contact records / expedition reports | Timed observations at named sites | Actual contact-time residuals | Highest-value observational check, but quality depends on clock, location, weather, limb and timing method |

Primary links:
- NASA solar catalogue: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html
- NASA lunar catalogue: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html
- NASA Besselian elements: https://eclipse.gsfc.nasa.gov/eclipse_besselian_from_mysqldump2.csv
- IMCCE eclipses: https://www.imcce.fr/recherche/equipes/ASD/inpop/ (verify current endpoint before ingestion)
- USNO data API: https://aa.usno.navy.mil/data/api.html
- USNO eclipse references: https://aa.usno.navy.mil/faq/eclipse_ref
- NASA SVS: https://svs.gsfc.nasa.gov/
- Swiss Ephemeris: https://www.astro.com/swisseph/
- Astronomy Engine: https://github.com/cosinekitty/astronomy
- Occult: https://www.lunar-occultations.com/iota/occult4.htm

## Planetary ephemerides and astrometry

| Source | What to compare | Notes |
|---|---|---|
| JPL Horizons / DE440 / DE441 | Heliocentric/barycentric state vectors, apparent and astrometric RA/Dec, range, angular separation | Primary high-precision ephemeris reference; lock observer, frame, correction and time scale |
| IMCCE INPOP | Planetary and lunar ephemeris state vectors | Independent numerical ephemeris family; compare only matched frame, epoch, target and correction conventions |
| INPOP / lunar laser ranging products | Lunar orbit and related parameters | Useful independent lunar-dynamics cross-check; record release and data span |
| Swiss Ephemeris | Planetary positions and event computations | Independent implementation but may rely on external ephemeris files; record which file set is used |
| JPL Horizons vs IMCCE INPOP | Difference series | Report vector-position residuals in km, angular residuals in arcsec, and time-offset effects; do not mix geometric and apparent coordinates |

Links:
- JPL Horizons: https://ssd.jpl.nasa.gov/horizons/
- JPL DE440/DE441: https://ssd.jpl.nasa.gov/doc/de440_de441.html
- IMCCE INPOP: https://www.imcce.fr/recherche/equipes/ASD/inpop/
- Swiss Ephemeris: https://www.astro.com/swisseph/

## Earth orientation, time and coordinate standards

| Source | Variables | Purpose |
|---|---|---|
| IERS finals / EOP | UT1−UTC, polar motion, celestial pole offsets | Earth rotation and topocentric observer geometry |
| USNO ΔT tables | Observed and predicted ΔT | TT−UT1, with uncertainty and model version |
| IAU SOFA | Standards-based algorithms | Time scales, precession-nutation, Earth rotation, coordinate transformations |
| IERS Conventions | Approved models and conventions | Reference framework for Earth orientation |
| Astropy + astropy-iers-data | Time, coordinates, EarthLocation, EOP integration | Independent software cross-check; pin versions and EOP table |
| NOVAS (USNO) | Astrometry algorithms | Independent astrometric implementation for selected coordinate checks |

Links:
- IERS data: https://www.iers.org/IERS/EN/DataProducts/EarthOrientationData/eop.html
- IERS data centre: https://datacenter.iers.org/
- USNO ΔT: https://maia.usno.navy.mil/ser7/
- IAU SOFA: https://www.iausofa.org/
- Astropy: https://www.astropy.org/
- USNO NOVAS: https://aa.usno.navy.mil/software/novas_info

## Lunar and terrestrial shape / horizon inputs

For high-accuracy local solar eclipse contacts, a smooth spherical Moon is not always sufficient:
- NASA LOLA / LDEM and Kaguya/SELENE lunar topography for lunar limb profile.
- SRTM or Copernicus DEM for observer terrain and horizon.
- IAU-approved solar radius convention and explicit lunar-limb correction model.
- Report smooth-limb geometric contacts separately from limb-corrected observed contacts.
- Terrain affects visibility and first/last visibility at a location; it does not change the geocentric eclipse event itself.

Links:
- NASA PDS: https://pds.nasa.gov/
- NASA LP DAAC SRTM: https://lpdaac.usgs.gov/products/srtmgl1v003/
- Copernicus DEM: https://registry.opendata.aws/copernicus-dem/
- JAXA DARTS: https://darts.isas.jaxa.jp/

## Galactic dynamics

There is no single directly observed “galactic calendar” dataset that makes a circular-orbit estimate a complete Milky Way orbit prediction. Cross-check a full dynamical model against:
- Gaia astrometry and its published data releases for stellar positions, parallaxes, proper motions and radial velocities.
- Published Milky Way gravitational potentials (for example, McMillan 2017 and later documented models).
- Independent orbit-integration packages such as galpy and AGAMA, with identical initial 6D phase-space state and potential.
- Solar Galactocentric position and velocity assumptions, bar/spiral/bulge/disk/halo components, and covariance.
- Report orbital period, radial and vertical oscillations, guiding-centre radius, uncertainty envelope, and sensitivity to potential choice.

Links:
- ESA Gaia archive: https://gea.esac.esa.int/archive/
- galpy: https://docs.galpy.org/
- AGAMA: https://agama.readthedocs.io/
- McMillan 2017: https://ui.adsabs.harvard.edu/abs/2017MNRAS.465.76M/abstract

## Required comparison protocol

1. Pin each source's release/version, URL, retrieval date, checksum and licence/attribution.
2. Determine shared model lineage. Mark each comparison as independent, partially independent, or same-source regression.
3. Match time scale, ephemeris, reference frame, origin, observer location, elevation, apparent/geometric correction and coordinate convention before calculating residuals.
4. Compare the same physical observable. Do not compare a geocentric greatest-eclipse instant to a local contact time.
5. For eclipses, compare event occurrence/type, greatest eclipse, each contact, magnitude, gamma, path, local visibility and phase durations independently.
6. For ephemerides, compare Cartesian vectors before derived sky coordinates; report km and arcsec residuals.
7. For Earth orientation, compare UT1−UTC and polar motion at the same epoch and EOP release.
8. For galactic dynamics, compare integrated trajectories under identical potential and initial conditions first, then quantify model-to-model uncertainty.
9. Keep calibration and held-out validation datasets disjoint.
10. Publish a source-by-source scorecard. Never collapse all domains into one “accuracy percentage”.

## Accuracy scorecard schema

Each comparison result should include:
- domain, target/event ID, source name and source version;
- source URL, retrieved-at timestamp, checksum;
- model commit, configuration hash, ephemeris and EOP versions;
- observable and unit;
- IVTECH value, reference value, signed residual, absolute residual;
- uncertainty of both values and normalized residual;
- status: pass / investigate / fail / not comparable;
- notes on shared source lineage and excluded effects.

No scorecard should be marked passed until the source records and reproducible calculation outputs are actually present.
