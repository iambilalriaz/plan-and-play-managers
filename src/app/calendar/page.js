"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import axios from "axios";
import AppShell from "@/components/layout/AppShell";
import BookingCard from "@/components/calendar/BookingCard";
import BookingModal from "@/components/bookings/BookingModal";
import ManualBookingForm from "@/components/bookings/ManualBookingForm";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { usePusher } from "@/components/providers/PusherProvider";
import { MdAdd, MdInbox } from "react-icons/md";

function formatDateKey(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d;
}

const FILTERS = [
  { key: "new", label: "New", color: "bg-orange-100 text-orange-700 border-orange-300", activeColor: "bg-orange-500 text-white border-orange-500" },
  { key: "today", label: "Today", color: "bg-green-100 text-green-700 border-green-300", activeColor: "bg-green-500 text-white border-green-500" },
  { key: "tomorrow", label: "Tomorrow", color: "bg-blue-100 text-blue-700 border-blue-300", activeColor: "bg-blue-500 text-white border-blue-500" },
  { key: "accepted", label: "Accepted", color: "bg-emerald-100 text-emerald-700 border-emerald-300", activeColor: "bg-emerald-500 text-white border-emerald-500" },
  { key: "cancelled", label: "Cancelled", color: "bg-red-100 text-red-700 border-red-300", activeColor: "bg-red-500 text-white border-red-500" },
  { key: "custom", label: "Custom Date", color: "bg-purple-100 text-purple-700 border-purple-300", activeColor: "bg-purple-500 text-white border-purple-500" },
];

export default function CalendarPage() {
  const { data: session } = useSession();
  const { refreshTrigger } = usePusher();

  const [activeFilter, setActiveFilter] = useState("new");
  const [customDate, setCustomDate] = useState(formatDateKey(new Date()));
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showManualForm, setShowManualForm] = useState(false);

  // Build query params based on active filter
  const getQueryParams = useCallback(() => {
    const today = formatDateKey(new Date());
    const tomorrow = formatDateKey(getTomorrow());

    switch (activeFilter) {
      case "new":
        return { status: "NEW" };
      case "today":
        return { date: today };
      case "tomorrow":
        return { date: tomorrow };
      case "accepted":
        return { status: "ACCEPTED" };
      case "cancelled":
        return { status: "CANCELLED,REJECTED" };
      case "custom":
        return { date: customDate };
      default:
        return { date: today };
    }
  }, [activeFilter, customDate]);

  // Fetch bookings
  const fetchBookings = useCallback(async () => {
    if (!session?.user?.arenaId) return;
    setLoading(true);

    try {
      const params = getQueryParams();
      const res = await axios.get("/api/bookings", { params });
      setBookings(res.data.bookings || []);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
    } finally {
      setLoading(false);
    }
  }, [session, getQueryParams]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings, refreshTrigger]);

  const handleBookingClick = (booking) => {
    setSelectedBooking(booking);
  };

  const handleBookingUpdate = () => {
    fetchBookings();
  };

  // Show date on cards for non-date-specific filters
  const showDateOnCards = ["new", "accepted", "cancelled"].includes(activeFilter);

  return (
    <AppShell>
      {/* Header */}
      <h1 className="text-2xl font-bold text-foreground">Bookings</h1>

      {/* Filter Tabs */}
      <div className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            onClick={() => setActiveFilter(filter.key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              activeFilter === filter.key
                ? filter.activeColor
                : filter.color
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Custom Date Picker */}
      {activeFilter === "custom" && (
        <div className="mt-3">
          <input
            type="date"
            value={customDate}
            onChange={(e) => setCustomDate(e.target.value)}
            className="rounded-lg border border-card-border bg-card-bg px-3 py-2 text-sm text-foreground focus:border-purple-500 focus:ring-1 focus:ring-purple-500 focus:outline-none"
          />
        </div>
      )}

      {/* Bookings List */}
      {loading ? (
        <div className="mt-12">
          <LoadingSpinner />
        </div>
      ) : bookings.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-muted">
          <MdInbox size={48} />
          <p className="mt-2 text-sm">No bookings found</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2 pb-20">
          {bookings.map((booking) => (
            <BookingCard
              key={booking._id}
              booking={booking}
              onClick={handleBookingClick}
              showDate={showDateOnCards}
            />
          ))}
        </div>
      )}

      {/* Fixed Footer Button */}
      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-card-border bg-card-bg p-4 lg:left-64">
        <button
          onClick={() => setShowManualForm(true)}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-green-700"
        >
          <MdAdd size={20} />
          Add Booking
        </button>
      </div>

      {/* Booking Detail Modal */}
      <BookingModal
        booking={selectedBooking}
        open={!!selectedBooking}
        onClose={() => setSelectedBooking(null)}
        onUpdate={handleBookingUpdate}
      />

      {/* Manual Booking Form */}
      <ManualBookingForm
        open={showManualForm}
        onClose={() => setShowManualForm(false)}
        onCreated={handleBookingUpdate}
        selectedDate={formatDateKey(new Date())}
      />
    </AppShell>
  );
}
