/**
 * Eclipse duration utilities.
 *
 * These functions calculate elapsed time from independently supplied contact
 * instants. They do not discover eclipse contacts or replace an ephemeris.
 * All timestamps must be ISO-8601 instants with an explicit UTC offset or Z.
 */

function parseInstant(value, name) {
  if (typeof value !== "string" || !/(Z|[+-]\d{2}:\d{2})$/.test(value)) {
    throw new TypeError(`${name} must be an ISO-8601 timestamp with timezone`);
  }
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) throw new TypeError(`${name} is not a valid timestamp`);
  return ms;
}

export function durationBetween(start, end) {
  const startMs = parseInstant(start, "start");
  const endMs = parseInstant(end, "end");
  const milliseconds = endMs - startMs;
  if (milliseconds < 0) throw new RangeError("end must not precede start");
  return {
    milliseconds,
    seconds: milliseconds / 1000,
    minutes: milliseconds / 60000,
    hours: milliseconds / 3600000
  };
}

/**
 * Calculate phase durations from contact instants.
 *
 * Solar contacts: P1/P4 = partial phase; P2/P3 = central total/annular phase.
 * Lunar contacts: P1/P4 = penumbral; U1/U4 = umbral partial;
 * U2/U3 = totality. Missing contacts mean the phase does not occur or is
 * unavailable; they are never silently estimated.
 */
export function calculateEclipseDurations(contacts) {
  if (!contacts || typeof contacts !== "object") {
    throw new TypeError("contacts object is required");
  }
  const phase = (startKey, endKey) => {
    if (contacts[startKey] == null || contacts[endKey] == null) return null;
    return durationBetween(contacts[startKey], contacts[endKey]);
  };

  return {
    solar: {
      partialFromP1ToP4: phase("P1", "P4"),
      centralFromP2ToP3: phase("P2", "P3")
    },
    lunar: {
      penumbralFromP1ToP4: phase("P1", "P4"),
      umbralPartialFromU1ToU4: phase("U1", "U4"),
      totalityFromU2ToU3: phase("U2", "U3")
    }
  };
}

/**
 * Convert NASA lunar catalogue durations (minutes) into seconds.
 * Null/undefined/blank/'-' means that phase is not applicable or unavailable.
 */
export function lunarCatalogDurations({ penumbralMinutes, partialMinutes, totalMinutes }) {
  const convert = (value, name) => {
    if (value == null || value === "" || value === "-") return null;
    const minutes = Number(value);
    if (!Number.isFinite(minutes) || minutes < 0) {
      throw new RangeError(`${name} must be a non-negative number of minutes`);
    }
    return { minutes, seconds: minutes * 60 };
  };
  return {
    penumbral: convert(penumbralMinutes, "penumbralMinutes"),
    partial: convert(partialMinutes, "partialMinutes"),
    total: convert(totalMinutes, "totalMinutes"),
    sourceUnit: "minutes"
  };
}
