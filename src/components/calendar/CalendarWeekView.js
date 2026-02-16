"use client";

import { useMemo } from "react";
import BookingCard from "./BookingCard";

/**
 * Week view: 7-column layout showing compact booking cards per day.
 */
export default function CalendarWeekView({
  selectedDate,
  bookings,
  onBookingClick,
  onDayClick,
}) {
  // Generate 7 days starting from selectedDate
  const days = useMemo(() => {
    const result = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(selectedDate);
      d.setDate(d.getDate() + i);
      result.push(d);
    }
    return result;
  }, [selectedDate]);

  // Group bookings by date
  const bookingsByDate = useMemo(() => {
    const map = {};
    bookings.forEach((b) => {
      if (!map[b.date]) map[b.date] = [];
      map[b.date].push(b);
    });
    return map;
  }, [bookings]);

  const formatDateKey = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const isToday = (d) => {
    const today = new Date();
    return formatDateKey(d) === formatDateKey(today);
  };

  return (
    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7">
      {days.map((day) => {
        const dateKey = formatDateKey(day);
        const dayBookings = bookingsByDate[dateKey] || [];

        return (
          <div
            key={dateKey}
            className={`rounded-xl border p-3 ${
              isToday(day) ? "border-green-300 bg-green-50/50" : "border-gray-200 bg-white"
            }`}
          >
            {/* Day header */}
            <button
              onClick={() => onDayClick?.(day)}
              className="mb-2 w-full text-left"
            >
              <p className="text-xs font-medium text-gray-500">
                {day.toLocaleDateString("en-US", { weekday: "short" })}
              </p>
              <p
                className={`text-lg font-bold ${
                  isToday(day) ? "text-green-600" : "text-gray-900"
                }`}
              >
                {day.getDate()}
              </p>
            </button>

            {/* Bookings list */}
            <div className="space-y-1.5">
              {dayBookings.length > 0 ? (
                dayBookings.map((b) => (
                  <BookingCard
                    key={b._id}
                    booking={b}
                    onClick={onBookingClick}
                  />
                ))
              ) : (
                <p className="py-4 text-center text-xs text-gray-400">
                  No bookings
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
