"use client";

import { useMemo } from "react";
import { generateTimeSlots } from "@/lib/slotUtils";
import BookingCard from "./BookingCard";
import { MdAdd } from "react-icons/md";

/**
 * Day view: time grid rows x net columns.
 * Shows bookings as colored cards in the appropriate slot/net cell.
 */
export default function CalendarDayView({
  arena,
  bookings,
  onBookingClick,
  onAddManual,
}) {
  // Generate time slots for the arena's operating hours
  const slots = useMemo(() => {
    if (!arena) return [];
    return generateTimeSlots(
      arena.openingTime,
      arena.closingTime,
      arena.crossesMidnight
    );
  }, [arena]);

  const nets = arena ? Array.from({ length: arena.nets }, (_, i) => i + 1) : [];

  // Map bookings to slot+net for quick lookup
  const bookingMap = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      const key = `${b.startTime}-${b.netNumber}`;
      if (!map[key]) map[key] = [];
      map[key].push(b);
    });
    return map;
  }, [bookings]);

  if (!arena) return null;

  // Convert "HH:mm" to 12h display
  const formatTime = (time) => {
    const [h, m] = time.split(":").map(Number);
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? "AM" : "PM";
    return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  return (
    <div className="mt-4 overflow-x-auto">
      <div className="min-w-[600px]">
        {/* Header row: Net labels */}
        <div className="grid gap-1" style={{ gridTemplateColumns: `80px repeat(${nets.length}, 1fr)` }}>
          <div className="p-2 text-xs font-medium text-gray-500">Time</div>
          {nets.map((net) => (
            <div
              key={net}
              className="rounded-t-lg bg-gray-100 p-2 text-center text-xs font-medium text-gray-700"
            >
              Net {net}
            </div>
          ))}
        </div>

        {/* Time slot rows */}
        {slots.map((slot) => (
          <div
            key={slot.start}
            className="grid gap-1 border-t border-gray-100"
            style={{ gridTemplateColumns: `80px repeat(${nets.length}, 1fr)` }}
          >
            {/* Time label */}
            <div className="flex items-start p-2 text-xs text-gray-500">
              {formatTime(slot.start)}
            </div>

            {/* Cells for each net */}
            {nets.map((net) => {
              const key = `${slot.start}-${net}`;
              const cellBookings = bookingMap[key] || [];

              return (
                <div
                  key={net}
                  className="group relative min-h-[64px] rounded-lg border border-transparent p-1 hover:border-gray-200 hover:bg-gray-50"
                >
                  {cellBookings.length > 0 ? (
                    cellBookings.map((b) => (
                      <BookingCard
                        key={b._id}
                        booking={b}
                        onClick={onBookingClick}
                      />
                    ))
                  ) : (
                    <button
                      onClick={() =>
                        onAddManual?.({
                          startTime: slot.start,
                          endTime: slot.end,
                          netNumber: net,
                        })
                      }
                      className="flex h-full w-full items-center justify-center rounded-lg opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <MdAdd className="text-gray-400" size={20} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
