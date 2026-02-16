"use client";

import { MdChevronLeft, MdChevronRight, MdToday } from "react-icons/md";

/**
 * Calendar header: view toggle (Day/Week) + date navigation.
 */
export default function CalendarToggle({
  viewMode,
  onViewChange,
  selectedDate,
  onDateChange,
}) {
  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatWeek = (date) => {
    const end = new Date(date);
    end.setDate(end.getDate() + 6);
    return `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} — ${end.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
  };

  const navigate = (direction) => {
    const d = new Date(selectedDate);
    if (viewMode === "day") {
      d.setDate(d.getDate() + direction);
    } else {
      d.setDate(d.getDate() + direction * 7);
    }
    onDateChange(d);
  };

  const goToday = () => onDateChange(new Date());

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* View Toggle */}
      <div className="flex rounded-lg border border-gray-200 bg-white">
        <button
          onClick={() => onViewChange("day")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            viewMode === "day"
              ? "bg-green-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          } rounded-l-lg`}
        >
          Day
        </button>
        <button
          onClick={() => onViewChange("week")}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            viewMode === "week"
              ? "bg-green-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          } rounded-r-lg`}
        >
          Week
        </button>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
        >
          <MdChevronLeft size={20} />
        </button>

        <span className="min-w-[180px] text-center text-sm font-medium text-gray-700">
          {viewMode === "day" ? formatDate(selectedDate) : formatWeek(selectedDate)}
        </span>

        <button
          onClick={() => navigate(1)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100"
        >
          <MdChevronRight size={20} />
        </button>

        <button
          onClick={goToday}
          className="ml-1 flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
        >
          <MdToday size={16} />
          Today
        </button>
      </div>
    </div>
  );
}
