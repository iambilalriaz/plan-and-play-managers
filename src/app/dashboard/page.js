"use client";

import { useState, useEffect } from "react";
import axios from "axios";
import AppShell from "@/components/layout/AppShell";
import MetricCard from "@/components/dashboard/MetricCard";
import BookingsBarChart from "@/components/dashboard/BookingsBarChart";
import RevenueChart from "@/components/dashboard/RevenueChart";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import {
  MdCalendarToday,
  MdCheckCircle,
  MdPhoneCallback,
  MdTrendingDown,
  MdAccessTime,
} from "react-icons/md";

const RANGE_OPTIONS = [
  { label: "Last 7 days", days: 7 },
  { label: "Last 30 days", days: 30 },
  { label: "Last 90 days", days: 90 },
];

function formatDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);

  useEffect(() => {
    setLoading(true);
    const now = new Date();
    const start = new Date(now);
    start.setDate(start.getDate() - range);

    axios
      .get("/api/dashboard", {
        params: { startDate: formatDate(start), endDate: formatDate(now) },
      })
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [range]);

  // Format time for peak hours display
  const formatTime = (time) => {
    if (!time) return "";
    const [h, m] = time.split(":").map(Number);
    const hour12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const ampm = h < 12 ? "AM" : "PM";
    return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

        {/* Range Selector */}
        <div className="flex gap-2">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.days}
              onClick={() => setRange(opt.days)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                range === opt.days
                  ? "bg-green-600 text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="mt-12">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {/* Metric Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              icon={MdCalendarToday}
              label="Total Bookings"
              value={data?.summary?.totalBookings || 0}
              color="text-blue-600"
            />
            <MetricCard
              icon={MdCheckCircle}
              label="Accepted"
              value={data?.summary?.acceptedBookings || 0}
              color="text-green-600"
            />
            <MetricCard
              icon={MdPhoneCallback}
              label="Manual Bookings"
              value={data?.summary?.manualBookings || 0}
              color="text-orange-600"
            />
            <MetricCard
              icon={MdTrendingDown}
              label="Cancellation Rate"
              value={`${data?.summary?.cancellationRate || 0}%`}
              color="text-red-600"
            />
          </div>

          {/* Charts */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 text-sm font-semibold text-gray-700">
                Daily Bookings
              </h2>
              <BookingsBarChart data={data?.dailyBookings || []} />
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-4 text-sm font-semibold text-gray-700">
                Booking Trend
              </h2>
              <RevenueChart data={data?.dailyBookings || []} />
            </div>
          </div>

          {/* Peak Hours */}
          {data?.peakHours?.length > 0 && (
            <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold text-gray-700">
                Peak Hours
              </h2>
              <div className="flex flex-wrap gap-3">
                {data.peakHours.map((p, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-sm"
                  >
                    <MdAccessTime className="text-green-600" />
                    <span className="font-medium text-gray-800">
                      {formatTime(p.time)}
                    </span>
                    <span className="text-gray-500">
                      ({p.count} bookings)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Source Breakdown */}
          <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-gray-700">
              Booking Source
            </h2>
            <div className="flex gap-6">
              <div>
                <p className="text-sm text-gray-500">App Bookings</p>
                <p className="text-xl font-bold text-blue-600">
                  {data?.summary?.appBookings || 0}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Manual Bookings</p>
                <p className="text-xl font-bold text-orange-600">
                  {data?.summary?.manualBookings || 0}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
