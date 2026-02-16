"use client";

import StatusBadge from "@/components/ui/StatusBadge";
import { MdPerson, MdPhone, MdAccessTime, MdCalendarToday } from "react-icons/md";

const formatTime = (time) => {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  const ampm = h < 12 ? "AM" : "PM";
  return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};

export default function BookingCard({ booking, onClick, showDate }) {
  const isManual = booking.bookingSource === "MANUAL";
  const isNew = booking.status === "NEW";

  const borderClass = isManual
    ? "border-l-4 border-l-blue-500 border border-blue-200 bg-blue-50"
    : isNew
      ? "border-l-4 border-l-orange-400 border border-orange-200 bg-orange-50"
      : "border-l-4 border-l-green-500 border border-green-200 bg-green-50";

  return (
    <button
      onClick={() => onClick?.(booking)}
      className={`w-full rounded-lg p-3 text-left transition-shadow hover:shadow-md ${borderClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2">
            <MdPerson className="shrink-0 text-muted" size={16} />
            <p className="truncate text-sm font-semibold text-foreground">
              {booking.customerName}
            </p>
          </div>

          {booking.phone && (
            <div className="flex items-center gap-2">
              <MdPhone className="shrink-0 text-muted" size={14} />
              <p className="text-xs text-muted">{booking.phone}</p>
            </div>
          )}

          {showDate && booking.date && (
            <div className="flex items-center gap-2">
              <MdCalendarToday className="shrink-0 text-muted" size={14} />
              <p className="text-xs text-muted">{formatDate(booking.date)}</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <MdAccessTime className="shrink-0 text-muted" size={14} />
            <p className="text-xs text-muted">
              {formatTime(booking.startTime)} — {formatTime(booking.endTime)}
            </p>
          </div>
        </div>

        <StatusBadge status={booking.status} bookingSource={booking.bookingSource} />
      </div>
    </button>
  );
}
