"use client";

import { MdAccessTime, MdSportsBaseball } from "react-icons/md";

/**
 * Displays a list of alternative free time slots.
 */
export default function SuggestionList({ suggestions }) {
  if (!suggestions || suggestions.length === 0) return null;

  const formatTime = (time) => {
    const [h, m] = time.split(":").map(Number);
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? "AM" : "PM";
    return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  return (
    <div className="space-y-2">
      {suggestions.map((slot, i) => (
        <div
          key={i}
          className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-3"
        >
          <div className="flex items-center gap-1 text-sm text-gray-700">
            <MdAccessTime className="text-green-600" />
            {formatTime(slot.startTime)} — {formatTime(slot.endTime)}
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <MdSportsBaseball className="text-green-600" />
            Net {slot.netNumber}
          </div>
          <span className="text-xs text-gray-400">{slot.date}</span>
        </div>
      ))}
    </div>
  );
}
