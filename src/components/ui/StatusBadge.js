"use client";

const STATUS_STYLES = {
  NEW: "bg-orange-100 text-orange-700 border-orange-300",
  ACCEPTED: "bg-green-100 text-green-700 border-green-300",
  MANUAL: "bg-white text-blue-700 border-blue-500 border-2",
  REJECTED: "bg-red-100 text-red-700 border-red-300",
  CANCELLED: "bg-gray-100 text-gray-600 border-gray-300",
};

export default function StatusBadge({ status, bookingSource }) {
  // Manual bookings get their own visual style
  const displayStatus = bookingSource === "MANUAL" ? "MANUAL" : status;
  const styles = STATUS_STYLES[displayStatus] || STATUS_STYLES.NEW;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${styles}`}
    >
      {displayStatus}
    </span>
  );
}
