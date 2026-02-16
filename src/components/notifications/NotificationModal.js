"use client";

import { usePusher } from "@/components/providers/PusherProvider";
import NewBookingPopup from "@/components/bookings/NewBookingPopup";

export default function NotificationModal() {
  const { newBooking, dismissNotification } = usePusher();

  if (!newBooking) return null;

  return (
    <NewBookingPopup
      booking={newBooking}
      open={true}
      onClose={dismissNotification}
      onUpdate={dismissNotification}
    />
  );
}
