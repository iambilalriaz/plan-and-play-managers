import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { checkSubscription } from "@/lib/subscriptionCheck";
import { findAlternativeSlots } from "@/lib/bookingUtils";
import { timeToMinutes } from "@/lib/slotUtils";
import Booking from "@/models/Booking";
import Arena from "@/models/Arena";

/**
 * GET /api/bookings/[id]/suggestions
 * Returns 3-5 free alternative slots for a conflicting booking.
 */
export async function GET(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { status } = await checkSubscription(session.user.managerId);
    if (status === "suspended") {
      return Response.json(
        { error: "Subscription suspended", redirect: "/dues" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const booking = await Booking.findById(id);
    if (!booking) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }

    const arena = await Arena.findById(booking.arenaId);
    if (!arena) {
      return Response.json({ error: "Arena not found" }, { status: 404 });
    }

    // Calculate booking duration in minutes
    const durationMinutes =
      timeToMinutes(booking.endTime) - timeToMinutes(booking.startTime);

    const suggestions = await findAlternativeSlots(
      arena,
      booking.date,
      durationMinutes > 0 ? durationMinutes : 60,
      5
    );

    return Response.json({ suggestions });
  } catch (error) {
    console.error("GET /api/bookings/[id]/suggestions error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
