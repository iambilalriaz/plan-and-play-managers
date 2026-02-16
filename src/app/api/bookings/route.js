import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { checkSubscription } from "@/lib/subscriptionCheck";
import { checkSlotConflict } from "@/lib/bookingUtils";
import Booking from "@/models/Booking";
import Arena from "@/models/Arena";
import pusher from "@/lib/pusher";

/**
 * GET /api/bookings
 * Query params:
 *   - date (single day) or startDate+endDate (range)
 *   - status (comma-separated, e.g. "NEW" or "CANCELLED,REJECTED")
 * Returns bookings for the manager's arena.
 */
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Subscription check
    const { status } = await checkSubscription(session.user.managerId);
    if (status === "suspended") {
      return Response.json(
        { error: "Subscription suspended", redirect: "/dues" },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const statusParam = searchParams.get("status");

    const query = {
      arenaId: session.user.arenaId,
    };

    // Status filter: use provided statuses or default to NEW + ACCEPTED
    if (statusParam) {
      const statuses = statusParam.split(",").map((s) => s.trim());
      query.status = { $in: statuses };
    } else {
      query.status = { $in: ["NEW", "ACCEPTED"] };
    }

    if (date) {
      query.date = date;
    } else if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate };
    }

    const bookings = await Booking.find(query).sort({ date: -1, startTime: 1 });

    return Response.json({ bookings });
  } catch (error) {
    console.error("GET /api/bookings error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/bookings
 * Create a manual booking. bookingSource=MANUAL, status=ACCEPTED.
 * Runs conflict check before creating.
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // Subscription check
    const { status } = await checkSubscription(session.user.managerId);
    if (status === "suspended") {
      return Response.json(
        { error: "Subscription suspended", redirect: "/dues" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { customerName, phone, date, startTime, endTime, notes } = body;

    if (!customerName || !date || !startTime || !endTime) {
      return Response.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Auto-assign net: find first available net
    const arena = await Arena.findById(session.user.arenaId);
    if (!arena) {
      return Response.json({ error: "Arena not found" }, { status: 404 });
    }

    let assignedNet = null;
    for (let net = 1; net <= arena.nets; net++) {
      const conflict = await checkSlotConflict(
        session.user.arenaId,
        date,
        startTime,
        endTime,
        net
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
        },
        { status: 409 }
      );
    }

    const booking = await Booking.create({
      arenaId: session.user.arenaId,
      customerName,
      phone: phone || "",
      date,
      startTime,
      endTime,
      netNumber: assignedNet,
      status: "ACCEPTED",
      bookingSource: "MANUAL",
      notes: notes || "",
    });

    // Trigger Pusher event for live calendar refresh
    await pusher.trigger(
      `private-arena-${session.user.arenaId}`,
      "booking-updated",
      { bookingId: booking._id, status: booking.status }
    );

    return Response.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bookings error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
