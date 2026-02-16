"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { getPusherClient } from "@/lib/pusherClient";

const PusherContext = createContext({
  newBooking: null,
  dismissNotification: () => {},
  refreshTrigger: 0,
});

export function usePusher() {
  return useContext(PusherContext);
}

export default function PusherProvider({ children }) {
  const { data: session } = useSession();
  const [newBooking, setNewBooking] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (!session?.user?.arenaId) return;

    const pusher = getPusherClient();
    const channelName = `private-arena-${session.user.arenaId}`;
    const channel = pusher.subscribe(channelName);

    // New booking from player app
    channel.bind("new-booking", (data) => {
      setNewBooking(data);
      setRefreshTrigger((prev) => prev + 1);
    });

    // Booking status updated
    channel.bind("booking-updated", () => {
      setRefreshTrigger((prev) => prev + 1);
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
    };
  }, [session?.user?.arenaId]);

  const dismissNotification = useCallback(() => {
    setNewBooking(null);
  }, []);

  return (
    <PusherContext.Provider value={{ newBooking, dismissNotification, refreshTrigger }}>
      {children}
    </PusherContext.Provider>
  );
}
