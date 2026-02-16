"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import axios from "axios";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { MdWarning } from "react-icons/md";

export default function AppShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [daysRemaining, setDaysRemaining] = useState(null);
  const [checking, setChecking] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  // Check subscription status on mount
  useEffect(() => {
    axios
      .get("/api/subscription")
      .then((res) => {
        setSubscriptionStatus(res.data.status);
        setDaysRemaining(res.data.daysRemaining);

        if (res.data.status === "suspended") {
          router.replace("/dues");
        }
      })
      .catch(() => {
        // Fail silently — allow rendering on error
      })
      .finally(() => setChecking(false));
  }, [router]);

  // Show loading while checking subscription (prevents flash of content for suspended users)
  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  // If suspended, don't render anything — redirect is in progress
  if (subscriptionStatus === "suspended") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content area — offset by sidebar width on desktop */}
      <div className="lg:ml-64">
        <TopBar onMenuToggle={() => setSidebarOpen(true)} />

        {/* Grace period warning banner */}
        {subscriptionStatus === "grace" && (
          <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 text-sm text-yellow-800 lg:px-6">
            <MdWarning className="shrink-0 text-yellow-600" />
            Your subscription has expired. You have {daysRemaining} day(s) left
            in the grace period. Please renew to avoid service interruption.
          </div>
        )}

        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
