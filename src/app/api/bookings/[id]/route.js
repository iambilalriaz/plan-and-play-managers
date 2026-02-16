import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { checkSubscription } from "@/lib/subscriptionCheck";
import { checkSlotConflict } from "@/lib/bookingUtils";
import Booking from "@/models/Booking";
import Arena from "@/models/Arena";
import pusher from "@/lib/pusher";

/**
 * PATCH /api/bookings/[id]
 * Update booking status (accept/reject).
 * On accept, runs conflict check to prevent double booking.
 */
export async function PATCH(request, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { status: subStatus } = await checkSubscription(session.user.managerId);
    if (subStatus === "suspended") {
      return Response.json(
        { error: "Subscription suspended", redirect: "/dues" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const body = await request.json();
    const { status, comments } = body;

    if (!["ACCEPTED", "REJECTED", "CANCELLED"].includes(status)) {
      return Response.json({ error: "Invalid status" }, { status: 400 });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return Response.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify booking belongs to manager's arena
    if (booking.arenaId.toString() !== session.user.arenaId) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    // If accepting, auto-assign a net and check for conflicts
    if (status === "ACCEPTED") {
      const arena = await Arena.findById(booking.arenaId);
      if (!arena) {
        return Response.json({ error: "Arena not found" }, { status: 404 });
      }

      // Find first available net
      let assignedNet = null;
      for (let net = 1; net <= arena.nets; net++) {
        const conflict = await checkSlotConflict(
          booking.arenaId,
          booking.date,
          booking.startTime,
          booking.endTime,
          net,
          booking._id
        );
        if (!conflict) {
          assignedNet = net;
          break;
        }
      }

      if (!assignedNet) {
        return Response.json(
          {
            error: "All nets are occupied for this time slot",
            allNetsOccupied: true,
            message: "Cannot accept — all nets are occupied for this time slot.",
          },
          { status: 409 }
        );
      }

      // Atomic update: only accept if still NEW (race condition guard)
      const updated = await Booking.findOneAndUpdate(
        { _id: id, status: "NEW" },
        { status: "ACCEPTED", netNumber: assignedNet, comments: comments || "" },
        { new: true }
      );

      if (!updated) {
        return Response.json(
          { error: "Booking already processed" },
          { status: 409 }
        );
      }

      // Trigger Pusher event
      await pusher.trigger(
        `private-arena-${session.user.arenaId}`,
        "booking-updated",
        { bookingId: updated._id, status: updated.status }
      );

      return Response.json({ booking: updated });
    }

    // For REJECTED or CANCELLED, just update
    booking.status = status;
    if (comments) booking.comments = comments;
    await booking.save();

    // Trigger Pusher event
    await pusher.trigger(
      `private-arena-${session.user.arenaId}`,
      "booking-updated",
      { bookingId: booking._id, status: booking.status }
    );

    return Response.json({ booking });
  } catch (error) {
    console.error("PATCH /api/bookings/[id] error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
