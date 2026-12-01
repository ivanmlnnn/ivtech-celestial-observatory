# Eclipse data ingestion and duration plan

Revision: 2026-12-02

## Scope

Build an event catalogue for solar and lunar eclipses, retaining source records and distinguishing published catalogue durations from IVTECH-computed durations.

NASA's Five Millennium Solar Eclipse Catalog covers 11,898 events from -1999 through +3000. Its tables include greatest-eclipse time, type, Saros, gamma, magnitude, path width, and central-line duration for central events. That central-line duration is **not** the complete partial-eclipse duration at every location.

NASA's Five Millennium Lunar Eclipse Catalog gives penumbral, partial-umbral, and total durations in minutes. Preserve these as source values with their provenance.

## Duration definitions

### Solar eclipse

For an observer at a specified location:
- P1 → P4: local partial eclipse duration.
- P2 → P3: local totality duration for a total eclipse, or annularity duration for an annular eclipse.
- Hybrid events may transition between annular and total along the ground track; report the local phase and location, not one misleading global value.

For the global path:
- Report central-line duration at greatest eclipse from the source catalogue where available.
- For an IVTECH calculation, derive the contact times from the shadow geometry along the path and label the point/location where the duration applies.
- Partial eclipses have no central P2/P3 phase; do not invent one.

### Lunar eclipse

- P1 → P4: total penumbral phase duration.
- U1 → U4: partial umbral phase duration (when applicable).
- U2 → U3: totality duration (when applicable).
- Preserve NASA's published minute values as catalogue values. A dash means not applicable/unavailable, not zero.
- A zero duration must remain distinguishable from a missing phase.

## New code

- `src/science/eclipse-duration.js` calculates elapsed durations from contact instants with explicit time zones.
- It converts lunar catalogue phase durations from minutes to seconds.
- It does not yet calculate contact instants. A validated ephemeris + contact root solver is required for that.

## Required data model per event

- event ID and source catalogue ID
- event date, published greatest-eclipse instant and its time scale
- eclipse family and type
- Saros number, gamma, magnitude
- source duration fields, source unit, and source URL
- contact times P1/P2/P3/P4 and/or U1/U2/U3/U4 when available
- calculated phase durations in seconds
- location and whether duration is local, central-line, or global phase
- ΔT/EOP assumptions, model version, uncertainty, and provenance

## Integrity rules

1. Never label a central-line duration as local duration for Jakarta or another city.
2. Never infer P1/P4 from the greatest-eclipse instant alone.
3. Never substitute a catalogue duration for an independently calculated IVTECH duration without labelling it.
4. Store missing phase as null; zero seconds is a valid numerical value.
5. Validate historical data against held-out observations and keep future forecasts immutable.

## Primary NASA references

- Solar catalog: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html
- Solar catalog key: https://eclipse.gsfc.nasa.gov/SEcat5/SEcatkey.html
- Lunar catalog: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html
- Lunar catalog key: https://eclipse.gsfc.nasa.gov/LEcat5/LEcatkey.html
- NASA Five Millennium Solar Eclipse publication: https://eclipse.gsfc.nasa.gov/5MCSE/TP2009-214174.pdf

## Five-millennium coverage totals

NASA's published index gives:
- Solar: 11,898 events — 4,200 partial, 3,956 annular, 3,173 total, 569 hybrid.
- Lunar: 12,064 events — 4,378 penumbral, 4,207 partial, 3,479 total.

These are catalogue coverage counts, not counts independently recomputed by IVTECH.

## Published duration extremes (catalogue, not IVTECH predictions)

- Longest annular solar central duration: 12m 23s (0150 Dec 07).
- Longest total solar central duration: 7m 29s (2186 Jul 16).
- Longest hybrid solar central duration: 1m 48s (-0979 Aug 13).
- Longest penumbral lunar phase: 296.5m (1322 Nov 24).
- Longest partial lunar umbral phase: 210.0m (2669 Feb 08).
- Longest total lunar phase: 106.6m (0318 May 31).

The solar figures refer to the central path duration, not the full local partial phase. Lunar figures are catalogue phase durations. All values depend on the source model and historical/future ΔT assumptions.
