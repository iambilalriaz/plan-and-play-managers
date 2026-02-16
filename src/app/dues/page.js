"use client";

import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import axios from "axios";
import AppShell from "@/components/layout/AppShell";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import {
  MdCheckCircle,
  MdWarning,
  MdError,
  MdEmail,
  MdLogout,
  MdCalendarToday,
} from "react-icons/md";

export default function DuesPage() {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("/api/subscription")
      .then((res) => setSubscription(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  if (!subscription) {
    return (
      <AppShell>
        <div className="text-center text-gray-500">
          Unable to load subscription info.
        </div>
      </AppShell>
    );
  }

  const { status, plan, startDate, endDate, daysRemaining, gracePeriodDays } =
    subscription;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Suspended: full-screen block with no navigation
  if (status === "suspended") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
              <MdError className="text-3xl text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-red-600">
              Subscription Suspended
            </h1>
            <p className="mt-3 text-sm text-gray-600">
              Your subscription has been suspended. Please contact support to
              renew your subscription and regain access to the platform.
            </p>
          </div>

          <div className="mt-6 space-y-3 rounded-lg bg-gray-50 p-4">
            {plan && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Plan</span>
                <span className="font-medium text-gray-900">
                  {plan === "trial" ? "Free Trial" : plan}
                </span>
              </div>
            )}
            {endDate && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Expired On</span>
                <span className="font-medium text-gray-900">
                  {formatDate(endDate)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 space-y-2">
            <a
              href="mailto:support@planandplay.com"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
            >
              <MdEmail size={18} />
              Contact Support
            </a>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <MdLogout size={18} />
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Active / Grace: show within AppShell with full navigation
  const statusConfig = {
    active: {
      icon: MdCheckCircle,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      title: "Subscription Active",
      titleColor: "text-green-700",
      badgeBg: "bg-green-100 text-green-700",
    },
    grace: {
      icon: MdWarning,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      title: "Grace Period",
      titleColor: "text-amber-700",
      badgeBg: "bg-amber-100 text-amber-700",
    },
  };

  const config = statusConfig[status] || statusConfig.active;
  const StatusIcon = config.icon;

  return (
    <AppShell>
      <h1 className="text-2xl font-bold text-gray-900">Subscription</h1>

      <div className="mx-auto mt-6 max-w-lg">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          {/* Status Header */}
          <div className="flex flex-col items-center text-center">
            <div
              className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ${config.iconBg}`}
            >
              <StatusIcon className={`text-2xl ${config.iconColor}`} />
            </div>
            <h2 className={`text-xl font-bold ${config.titleColor}`}>
              {config.title}
            </h2>
            <span
              className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${config.badgeBg}`}
            >
              {plan === "trial" ? "Free Trial" : plan}
            </span>
          </div>

          {/* Details */}
          <div className="mt-6 space-y-3 rounded-lg bg-gray-50 p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Start Date</span>
              <span className="font-medium text-gray-900">
                {formatDate(startDate)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">End Date</span>
              <span className="font-medium text-gray-900">
                {formatDate(endDate)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Days Remaining</span>
              <span
                className={`font-bold ${
                  daysRemaining <= 5 ? "text-red-600" : "text-gray-900"
                }`}
              >
                {daysRemaining}
              </span>
            </div>
            {gracePeriodDays > 0 && status !== "active" && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Grace Period</span>
                <span className="font-medium text-gray-900">
                  {gracePeriodDays} days
                </span>
              </div>
            )}
          </div>

          {/* Status-specific messages */}
          {status === "active" && daysRemaining <= 7 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              Your {plan === "trial" ? "trial" : "subscription"} expires in{" "}
              <strong>{daysRemaining} days</strong>. Contact support to renew.
            </div>
          )}

          {status === "grace" && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              Your subscription has expired. You have{" "}
              <strong>{gracePeriodDays} days</strong> grace period to renew
              before access is suspended.
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 space-y-2">
            <a
              href="mailto:support@planandplay.com"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
            >
              <MdEmail size={18} />
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
