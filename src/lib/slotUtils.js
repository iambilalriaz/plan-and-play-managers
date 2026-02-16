/**
 * Pure utility functions for time slot generation.
 * Safe for client-side use (no DB imports).
 */

/**
 * Convert "HH:mm" to total minutes from midnight.
 */
export function timeToMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/**
 * Convert total minutes to "HH:mm" string.
 */
export function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Generate time slots for an arena's operating hours.
 * Handles midnight crossing (e.g., 15:00 → 04:00 next day).
 *
 * @param {string} openingTime - "HH:mm"
 * @param {string} closingTime - "HH:mm"
 * @param {boolean} crossesMidnight
 * @param {number} intervalMinutes - slot duration (default 60)
 * @returns {Array<{ start: string, end: string }>}
 */
export function generateTimeSlots(
  openingTime,
  closingTime,
  crossesMidnight,
  intervalMinutes = 60
) {
  const slots = [];
  const openMin = timeToMinutes(openingTime);
  const closeMin = timeToMinutes(closingTime);

  if (crossesMidnight) {
    // Part 1: openingTime → 24:00 (midnight)
    for (let t = openMin; t + intervalMinutes <= 24 * 60; t += intervalMinutes) {
      slots.push({
        start: minutesToTime(t),
        end: minutesToTime(t + intervalMinutes),
      });
    }
    // Part 2: 00:00 → closingTime
    for (let t = 0; t + intervalMinutes <= closeMin; t += intervalMinutes) {
      slots.push({
        start: minutesToTime(t),
        end: minutesToTime(t + intervalMinutes),
      });
    }
  } else {
    for (let t = openMin; t + intervalMinutes <= closeMin; t += intervalMinutes) {
      slots.push({
        start: minutesToTime(t),
        end: minutesToTime(t + intervalMinutes),
      });
    }
  }

  return slots;
}
