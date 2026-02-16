"use client";

import { useState } from "react";
import axios from "axios";
import Modal from "@/components/ui/Modal";
import { timeToMinutes, minutesToTime } from "@/lib/slotUtils";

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

// Hours options (1-10)
const HOUR_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 1);

export default function ManualBookingForm({
  open,
  onClose,
  onCreated,
  prefill,
  selectedDate,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState(
    prefill?.date || selectedDate || new Date().toISOString().split("T")[0]
  );
  const [startTime, setStartTime] = useState(prefill?.startTime || "");
  const [hours, setHours] = useState(1);
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Calculate endTime from startTime + hours
    const startMinutes = timeToMinutes(startTime);
    const endMinutes = startMinutes + hours * 60;
    const endTime = minutesToTime(endMinutes);

    try {
      const res = await axios.post("/api/bookings", {
        customerName,
        phone,
        date,
        startTime,
        endTime,
        notes,
      });

      onCreated?.(res.data.booking);
      // Reset form
      setCustomerName("");
      setPhone("");
      setNotes("");
      setHours(1);
      onClose();
    } catch (err) {
      if (err.response?.status === 409) {
        const msg = err.response?.data?.allNetsOccupied
          ? "All nets are occupied for this time slot. Please choose a different time."
          : "This slot is already occupied. Please choose a different time.";
        setError(msg);
      } else {
        setError(err.response?.data?.error || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Manual Booking">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Customer Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Customer Name *
          </label>
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2.5 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9+]/g, "");
              setPhone(val);
            }}
            placeholder="e.g., +923001234567"
            className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2.5 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Date */}
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Date *
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2.5 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Start Time + Hours */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Start Time *
            </label>
            <select
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2.5 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            >
              <option value="">Select</option>
              {TIME_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Duration (Hours) *
            </label>
            <select
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2.5 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
            >
              {HOUR_OPTIONS.map((h) => (
                <option key={h} value={h}>
                  {h} {h === 1 ? "hour" : "hours"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Notes
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2.5 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Booking"}
        </button>
      </form>
    </Modal>
  );
}
