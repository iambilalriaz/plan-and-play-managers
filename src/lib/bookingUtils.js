/**
 * Server-only booking utilities (requires DB access).
 * Do NOT import from client components.
 */
import { connectDB } from "@/lib/db";
import Booking from "@/models/Booking";
import { generateTimeSlots } from "@/lib/slotUtils";

/**
 * Check if a slot conflicts with existing bookings.
 * Uses overlap detection: two time ranges overlap if start1 < end2 AND start2 < end1.
 */
export async function checkSlotConflict(
  arenaId,
  date,
  startTime,
  endTime,
  netNumber,
  excludeBookingId = null
) {
  await connectDB();

  const query = {
    arenaId,
    date,
    netNumber,
    status: { $in: ["NEW", "ACCEPTED"] },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  if (excludeBookingId) {
    query._id = { $ne: excludeBookingId };
  }

  return Booking.findOne(query);
}

/**
 * Find alternative free slots for a given date and arena.
 */
export async function findAlternativeSlots(
  arena,
  date,
  durationMinutes = 60,
  maxSuggestions = 5
) {
  await connectDB();

  const slots = generateTimeSlots(
    arena.openingTime,
    arena.closingTime,
    arena.crossesMidnight,
    durationMinutes
  );

  const existingBookings = await Booking.find({
    arenaId: arena._id,
    date,
    status: { $in: ["NEW", "ACCEPTED"] },
  });

  const suggestions = [];

  for (const slot of slots) {
    for (let net = 1; net <= arena.nets; net++) {
      const hasConflict = existingBookings.some(
        (b) =>
          b.netNumber === net &&
          b.startTime < slot.end &&
          b.endTime > slot.start
      );

      if (!hasConflict) {
        suggestions.push({
          date,
          startTime: slot.start,
          endTime: slot.end,
          netNumber: net,
        });
      }

      if (suggestions.length >= maxSuggestions) return suggestions;
    }
  }

  return suggestions;
}
