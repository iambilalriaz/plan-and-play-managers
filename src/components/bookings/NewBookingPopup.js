"use client";

import { useState } from "react";
import axios from "axios";
import Modal from "@/components/ui/Modal";
import {
  MdPerson,
  MdPhone,
  MdCalendarToday,
  MdAccessTime,
  MdCheckCircle,
  MdCancel,
  MdWarning,
  MdNotifications,
} from "react-icons/md";

export default function NewBookingPopup({ booking, open, onClose, onUpdate }) {
  const [loading, setLoading] = useState(false);
  const [comments, setComments] = useState("");
  const [result, setResult] = useState(null); // { type: "success" | "occupied" | "error", message, booking }

  if (!booking) return null;

  const formatTime = (time) => {
    if (!time) return "";
    const [h, m] = time.split(":").map(Number);
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? "AM" : "PM";
    return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  const handleAccept = async () => {
    setLoading(true);
    setResult(null);

    try {
      const res = await axios.patch(`/api/bookings/${booking._id}`, {
        status: "ACCEPTED",
        comments,
      });
      setResult({
        type: "success",
        message: `Booking accepted! Assigned to Net ${res.data.booking.netNumber}.`,
        booking: res.data.booking,
      });
      onUpdate?.();
    } catch (err) {
      if (err.response?.status === 409 && err.response?.data?.allNetsOccupied) {
        setResult({
          type: "occupied",
          message: "All nets are occupied for this time slot. The booking cannot be accepted.",
        });
      } else {
        setResult({
          type: "error",
          message: err.response?.data?.error || "Something went wrong.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    setLoading(true);
    setResult(null);

    try {
      await axios.patch(`/api/bookings/${booking._id}`, {
        status: "REJECTED",
        comments,
      });
      setResult({
        type: "rejected",
        message: "Booking has been rejected.",
      });
      onUpdate?.();
    } catch (err) {
      setResult({
        type: "error",
        message: err.response?.data?.error || "Something went wrong.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNotifyCustomer = () => {
    if (booking.phone) {
      const message = result?.type === "success"
        ? `Hi ${booking.customerName}, your booking on ${booking.date} from ${formatTime(booking.startTime)} to ${formatTime(booking.endTime)} has been confirmed at Net ${result.booking?.netNumber}. See you there!`
        : `Hi ${booking.customerName}, unfortunately all nets are occupied for your requested slot on ${booking.date} from ${formatTime(booking.startTime)} to ${formatTime(booking.endTime)}. Please try a different time.`;
      window.open(`https://wa.me/${booking.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(message)}`, "_blank");
    }
  };

  const handleDone = () => {
    setResult(null);
    setComments("");
    onClose();
  };

  return (
    <Modal open={open} onClose={handleDone} title="New Booking Request">
      {/* Booking Details */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MdPerson className="text-gray-400" />
          <span className="font-medium text-gray-900">{booking.customerName}</span>
        </div>

        {booking.phone && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MdPhone className="text-gray-400" />
            {booking.phone}
          </div>
        )}

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MdCalendarToday className="text-gray-400" />
          {booking.date}
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MdAccessTime className="text-gray-400" />
          {formatTime(booking.startTime)} — {formatTime(booking.endTime)}
        </div>

        {booking.notes && (
          <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
            <strong>Notes:</strong> {booking.notes}
          </div>
        )}
      </div>

      {/* Result Messages */}
      {result?.type === "success" && (
        <div className="mt-4 rounded-lg bg-green-50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-green-700">
            <MdCheckCircle size={18} />
            {result.message}
          </div>
          {booking.phone && (
            <button
              onClick={handleNotifyCustomer}
              className="mt-3 flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700"
            >
              <MdNotifications size={16} />
              Notify Customer via WhatsApp
            </button>
          )}
          <button
            onClick={handleDone}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Done
          </button>
        </div>
      )}

      {result?.type === "occupied" && (
        <div className="mt-4 rounded-lg bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-amber-700">
            <MdWarning size={18} />
            {result.message}
          </div>
          {booking.phone && (
            <button
              onClick={handleNotifyCustomer}
              className="mt-3 flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-amber-700"
            >
              <MdNotifications size={16} />
              Notify Customer (Unavailable)
            </button>
          )}
          <div className="mt-2 flex gap-2">
            <button
              onClick={handleReject}
              disabled={loading}
              className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              Reject Booking
            </button>
            <button
              onClick={handleDone}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {result?.type === "rejected" && (
        <div className="mt-4 rounded-lg bg-red-50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-red-700">
            <MdCancel size={18} />
            {result.message}
          </div>
          {booking.phone && (
            <button
              onClick={handleNotifyCustomer}
              className="mt-3 flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
            >
              <MdNotifications size={16} />
              Notify Customer
            </button>
          )}
          <button
            onClick={handleDone}
            className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Done
          </button>
        </div>
      )}

      {result?.type === "error" && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {result.message}
        </div>
      )}

      {/* Actions (only show when no result yet) */}
      {!result && (
        <div className="mt-6 space-y-3">
          <textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Add a comment (optional)"
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none"
          />

          <div className="flex gap-3">
            <button
              onClick={handleAccept}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
            >
              <MdCheckCircle />
              {loading ? "Processing..." : "Accept"}
            </button>
            <button
              onClick={handleReject}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              <MdCancel />
              Reject
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
