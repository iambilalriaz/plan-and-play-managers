"use client";

import { useMemo } from "react";
import { generateTimeSlots } from "@/lib/slotUtils";
import BookingCard from "./BookingCard";
import { MdAdd } from "react-icons/md";

const formatTime = (time) => {
  const [h, m] = time.split(":").map(Number);
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const ampm = h < 12 ? "AM" : "PM";
  return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
};

export default function DateNetTimeline({
  arena,
  bookings,
  selectedNet,
  onBookingClick,
  onAddManual,
}) {
  const slots = useMemo(() => {
    if (!arena) return [];
    return generateTimeSlots(
      arena.openingTime,
      arena.closingTime,
      arena.crossesMidnight
    );
  }, [arena]);

  // Filter bookings by selected net
  const filteredBookings = useMemo(() => {
    if (selectedNet === "all") return bookings;
    return bookings.filter((b) => b.netNumber === selectedNet);
  }, [bookings, selectedNet]);

  // Group bookings by start time
  const bookingsBySlot = useMemo(() => {
    const map = {};
    filteredBookings.forEach((b) => {
      if (!map[b.startTime]) map[b.startTime] = [];
      map[b.startTime].push(b);
    });
    return map;
  }, [filteredBookings]);

  if (!arena) return null;

  return (
    <div className="mt-4 space-y-1">
      {slots.map((slot) => {
        const slotBookings = bookingsBySlot[slot.start] || [];
        const hasBookings = slotBookings.length > 0;

        return (
          <div key={slot.start} className="flex gap-3">
            {/* Time label */}
            <div className="w-20 shrink-0 pt-3 text-right">
              <span className="text-xs font-medium text-gray-500">
                {formatTime(slot.start)}
              </span>
            </div>

            {/* Timeline line + dot */}
            <div className="flex flex-col items-center">
              <div
                className={`h-3 w-3 shrink-0 rounded-full border-2 ${
                  hasBookings
                    ? "border-green-500 bg-green-500"
                    : "border-gray-300 bg-white"
                }`}
                style={{ marginTop: "14px" }}
              />
              <div className="w-0.5 flex-1 bg-gray-200" />
            </div>

            {/* Content */}
            <div className="min-w-0 flex-1 pb-2 pt-1">
              {hasBookings ? (
                <div className="space-y-2">
                  {slotBookings.map((b) => (
                    <BookingCard
                      key={b._id}
                      booking={b}
                      onClick={onBookingClick}
                    />
                  ))}
                </div>
              ) : (
                <button
                  onClick={() =>
                    onAddManual?.({
                      startTime: slot.start,
                      endTime: slot.end,
                    })
                  }
                  className="flex w-full items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2.5 text-sm text-gray-400 transition-colors hover:border-green-400 hover:bg-green-50 hover:text-green-600"
                >
                  <MdAdd size={16} />
                  <span>{formatTime(slot.start)} — {formatTime(slot.end)}</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
