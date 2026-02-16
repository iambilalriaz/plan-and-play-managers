"use client";

import { useState } from "react";
import axios from "axios";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import SuggestionList from "./SuggestionList";
import {
  MdPerson,
  MdPhone,
  MdCalendarToday,
  MdAccessTime,
  MdCheckCircle,
  MdCancel,
  MdLightbulb,
} from "react-icons/md";

export default function BookingModal({ booking, open, onClose, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conflict, setConflict] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [comments, setComments] = useState("");

  if (!booking) return null;

  const isNew = booking.status === "NEW" && booking.bookingSource === "APP";

  const handleAction = async (status) => {
    setLoading(true);
    setError("");
    setConflict(false);

    try {
      const res = await axios.patch(`/api/bookings/${booking._id}`, {
        status,
        comments,
      });
      onUpdate?.(res.data.booking);
      onClose();
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.conflict) {
        setConflict(true);
        setError(err.response.data.message || "This slot is already occupied.");
        fetchSuggestions();
      } else {
        setError(err.response?.data?.error || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSuggestions = async () => {
    try {
      const res = await axios.get(`/api/bookings/${booking._id}/suggestions`);
      setSuggestions(res.data.suggestions || []);
    } catch {
      // Silently fail for suggestions
    }
  };

  const formatTime = (time) => {
    const [h, m] = time.split(":").map(Number);
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? "AM" : "PM";
    return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  return (
    <Modal open={open} onClose={onClose} title="Booking Details">
      {/* Booking Info */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MdPerson className="text-muted" />
            <span className="font-medium text-foreground">
              {booking.customerName}
            </span>
          </div>
          <StatusBadge
            status={booking.status}
            bookingSource={booking.bookingSource}
          />
        </div>

        {booking.phone && (
          <div className="flex items-center gap-2 text-sm text-muted">
            <MdPhone className="text-muted" />
            {booking.phone}
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-muted">
          <MdCalendarToday className="text-muted" />
          {booking.date}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted">
          <MdAccessTime className="text-muted" />
          {formatTime(booking.startTime)} — {formatTime(booking.endTime)}
        </div>

        {booking.notes && (
          <div className="rounded-lg bg-surface p-3 text-sm text-muted">
            <strong className="text-foreground">Notes:</strong> {booking.notes}
          </div>
        )}

        {booking.comments && (
          <div className="rounded-lg bg-surface p-3 text-sm text-muted">
            <strong className="text-foreground">Comments:</strong> {booking.comments}
          </div>
        )}
      </div>

      {/* Error / Conflict Message */}
      {error && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Alternative Suggestions */}
      {conflict && suggestions.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 flex items-center gap-1 text-sm font-medium text-foreground">
            <MdLightbulb className="text-yellow-500" />
            Suggested Alternatives
          </div>
          <SuggestionList suggestions={suggestions} />
        </div>
      )}

      {/* Actions for NEW bookings from APP */}
      {isNew && (
        <div className="mt-6 space-y-3">
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Add a comment (optional)"
            rows={2}
            className="w-full rounded-lg border border-card-border bg-card-bg px-3 py-2 text-sm text-foreground focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          />

          <div className="flex gap-3">
            <button
              onClick={() => handleAction("ACCEPTED")}
              disabled={loading || conflict}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MdCheckCircle />
              Accept
            </button>
            <button
              onClick={() => handleAction("REJECTED")}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              <MdCancel />
              Reject
            </button>
          </div>
        </div>
      )}

      {/* Cancel action for ACCEPTED bookings */}
      {booking.status === "ACCEPTED" && (
        <div className="mt-6">
          <button
            onClick={() => handleAction("CANCELLED")}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            <MdCancel />
            {loading ? "Cancelling..." : "Cancel Booking"}
          </button>
        </div>
      )}
    </Modal>
  );
}
