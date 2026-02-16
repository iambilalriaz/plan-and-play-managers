"use client";

import { MdAccessTime, MdInfo } from "react-icons/md";

// Generate time options in 30-minute intervals
const TIME_OPTIONS = [];
for (let h = 0; h < 24; h++) {
  for (let m = 0; m < 60; m += 30) {
    const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? "AM" : "PM";
    const label = `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
    TIME_OPTIONS.push({ value, label });
  }
}

export default function TimeRangePicker({
  openingTime,
  closingTime,
  onOpeningChange,
  onClosingChange,
}) {
  const crossesMidnight = closingTime && openingTime && closingTime < openingTime;

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Opening Time */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            <MdAccessTime className="mr-1 inline text-lg" />
            Opening Time
          </label>
          <select
            value={openingTime}
            onChange={(e) => onOpeningChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          >
            <option value="">Select opening time</option>
            {TIME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Closing Time */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            <MdAccessTime className="mr-1 inline text-lg" />
            Closing Time
          </label>
          <select
            value={closingTime}
            onChange={(e) => onClosingChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          >
            <option value="">Select closing time</option>
            {TIME_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Midnight crossing notice */}
      {crossesMidnight && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
          <MdInfo className="mt-0.5 shrink-0 text-lg" />
          <span>
            Your schedule crosses midnight (e.g.,{" "}
            {TIME_OPTIONS.find((o) => o.value === openingTime)?.label} to{" "}
            {TIME_OPTIONS.find((o) => o.value === closingTime)?.label} next day).
            The system will handle this automatically.
          </span>
        </div>
      )}
    </div>
  );
}
